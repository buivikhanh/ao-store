import { withTransaction } from '../config/database.js';
import * as Menu from '../models/Menu.js';
import { badRequest, notFound } from '../utils/errors.js';

export const MAX_DEPTH = 3;

const byOrder = (a, b) => a.sort_order - b.sort_order || a.id - b.id;

function indexItems(items) {
  const byId = new Map(items.map((item) => [item.id, item]));
  const children = new Map();
  for (const item of items) {
    const key = item.parent_id ?? null;
    if (!children.has(key)) children.set(key, []);
    children.get(key).push(item);
  }
  for (const list of children.values()) list.sort(byOrder);
  return { byId, children };
}

// Number of levels from the root down to this item (root = 1)
function depthOf(id, byId) {
  let depth = 0;
  let current = byId.get(id);
  while (current) {
    depth += 1;
    current = current.parent_id === null ? null : byId.get(current.parent_id);
  }
  return depth;
}

// Levels in the subtree starting at this item (leaf = 1)
function heightOf(id, children) {
  const kids = children.get(id) || [];
  return 1 + Math.max(0, ...kids.map((kid) => heightOf(kid.id, children)));
}

function isDescendant(candidateId, ancestorId, byId) {
  let current = byId.get(candidateId);
  while (current) {
    if (current.id === ancestorId) return true;
    current = current.parent_id === null ? null : byId.get(current.parent_id);
  }
  return false;
}

// Builds the nested tree. With onlyActive, a hidden item hides its whole branch.
export function buildTree(items, { onlyActive = false } = {}) {
  const { children } = indexItems(items);
  const build = (parentId) =>
    (children.get(parentId) || [])
      .filter((item) => !onlyActive || item.is_active)
      .map((item) => ({ ...item, children: build(item.id) }));
  return build(null);
}

export async function publicTree() {
  return buildTree(await Menu.listAll(), { onlyActive: true });
}

export async function adminTree() {
  return buildTree(await Menu.listAll());
}

export async function create({ parentId = null, label, url, isActive }) {
  const items = await Menu.listAll();
  const { byId, children } = indexItems(items);

  if (parentId !== null) {
    if (!byId.has(parentId)) throw badRequest('Parent menu item not found');
    if (depthOf(parentId, byId) >= MAX_DEPTH) {
      throw badRequest(`Menus can only be ${MAX_DEPTH} levels deep`);
    }
  }
  const siblings = children.get(parentId) || [];
  const sortOrder = siblings.length ? Math.max(...siblings.map((item) => item.sort_order)) + 1 : 0;
  return Menu.insert({ parentId, label, url, sortOrder, isActive });
}

export async function update(id, changes) {
  const items = await Menu.listAll();
  const { byId, children } = indexItems(items);
  const current = byId.get(id);
  if (!current) throw notFound('Menu item not found');

  if (changes.parentId !== undefined && changes.parentId !== current.parent_id) {
    const { parentId } = changes;
    if (parentId !== null) {
      if (!byId.has(parentId)) throw badRequest('Parent menu item not found');
      if (isDescendant(parentId, id, byId)) {
        throw badRequest('A menu item cannot be moved under itself or its own children');
      }
      if (depthOf(parentId, byId) + heightOf(id, children) > MAX_DEPTH) {
        throw badRequest(`Menus can only be ${MAX_DEPTH} levels deep`);
      }
    }
    // Moved items go to the end of their new level
    const siblings = (indexItems(items).children.get(parentId) || []).filter(
      (item) => item.id !== id
    );
    const sortOrder = siblings.length
      ? Math.max(...siblings.map((item) => item.sort_order)) + 1
      : 0;
    await Menu.setSortOrder(id, sortOrder);
  }
  return Menu.update(id, changes);
}

export async function remove(id) {
  if (!(await Menu.findById(id))) throw notFound('Menu item not found');
  await Menu.remove(id);
}

// Swaps the item with its previous/next sibling; orders are renumbered so ties cannot block a move
export async function move(id, direction) {
  await withTransaction(async (conn) => {
    const items = await Menu.listAll(conn);
    const { byId, children } = indexItems(items);
    const current = byId.get(id);
    if (!current) throw notFound('Menu item not found');

    const siblings = [...(children.get(current.parent_id ?? null) || [])];
    const index = siblings.findIndex((item) => item.id === id);
    const target = direction === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= siblings.length) return;

    [siblings[index], siblings[target]] = [siblings[target], siblings[index]];
    for (const [position, item] of siblings.entries()) {
      if (item.sort_order !== position) await Menu.setSortOrder(item.id, position, conn);
    }
  });
  return adminTree();
}
