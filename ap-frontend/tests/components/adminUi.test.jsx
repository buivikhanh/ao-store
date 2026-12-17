import { describe, test, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Routes, Route } from 'react-router-dom';
import { AuthContext } from '../../src/context/AuthContext';
import AdminLayout from '../../src/components/admin/AdminLayout';
import {
  AreaChart,
  MiniBars,
  MiniLine,
  Donut,
  formatCompact,
} from '../../src/components/admin/charts';
import { StatCard, ChangeChip } from '../../src/components/admin/AdminUi';
import { Wallet } from 'lucide-react';

const labels = ['T1', 'T2', 'T3'];

describe('admin ui', () => {
  test('charts render with data and with all-zero data', () => {
    const series = [
      { name: 'A', color: '#4f46e5', data: [1, 5, 3] },
      { name: 'B', color: '#16a34a', data: [0, 0, 0] },
    ];
    expect(renderToString(<AreaChart labels={labels} series={series} />)).toContain('<path');
    expect(
      renderToString(
        <AreaChart labels={labels} series={[{ name: 'Z', color: '#000', data: [0, 0, 0] }]} />
      )
    ).toContain('svg');
    expect(renderToString(<MiniBars data={[0, 2, 4]} labels={labels} />)).toContain('rounded-full');
    expect(renderToString(<MiniLine data={[0, 0, 0]} labels={labels} />)).toContain('svg');
    expect(renderToString(<Donut percent={53} centerTop='53%' centerBottom='App' />)).toContain(
      '53%'
    );
  });

  test('format and chips', () => {
    expect(formatCompact(2500000)).toBe('2.5 tr');
    expect(formatCompact(1200000000)).toBe('1.2 tỷ');
    expect(formatCompact(900)).toBe('900');
    expect(renderToString(<ChangeChip change={-18} />)).toContain('text-red-500');
    expect(renderToString(<ChangeChip change={null} />)).toBe('');
    expect(
      renderToString(<StatCard icon={Wallet} tone='x' label='L' value='1' change={5} />)
    ).toContain('text-green-600');
  });

  test('sidebar is filtered by role', () => {
    const render = (role, location = '/admin') =>
      renderToString(
        <StaticRouter location={location}>
          <AuthContext.Provider value={{ user: { fullName: 'Ann', role }, logout: () => {} }}>
            <Routes>
              <Route path='/admin/*' element={<AdminLayout />} />
            </Routes>
          </AuthContext.Provider>
        </StaticRouter>
      );
    const admin = render('admin');
    expect(admin).toContain('Tài khoản');
    expect(admin).toContain('Đơn hàng');
    const staff = render('staff');
    expect(staff).not.toContain('Tài khoản');
    expect(staff).not.toContain('Đơn hàng');
    expect(staff).not.toContain('Sản phẩm');
    expect(staff).toContain('Sửa chữa');
  });

  test('products, categories and brands share one collapsible group', () => {
    const closed = renderToString(
      <StaticRouter location='/admin'>
        <AuthContext.Provider
          value={{ user: { fullName: 'Ann', role: 'admin' }, logout: () => {} }}
        >
          <Routes>
            <Route path='/admin/*' element={<AdminLayout />} />
          </Routes>
        </AuthContext.Provider>
      </StaticRouter>
    );
    expect(closed).toContain('aria-expanded="false"');
    expect(closed).not.toContain('Thương hiệu');

    const open = renderToString(
      <StaticRouter location='/admin/brands'>
        <AuthContext.Provider
          value={{ user: { fullName: 'Ann', role: 'admin' }, logout: () => {} }}
        >
          <Routes>
            <Route path='/admin/*' element={<AdminLayout />} />
          </Routes>
        </AuthContext.Provider>
      </StaticRouter>
    );
    expect(open).toContain('aria-expanded="true"');
    for (const label of ['Danh mục', 'Thương hiệu']) expect(open).toContain(label);
    expect(open).toContain('href="/admin/categories"');
    expect(open).toContain('href="/admin/products"');
  });
});
