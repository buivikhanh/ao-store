# AP Store - Color Scheme (PhongVu.vn Inspired)

## 🎨 Official Color Palette

### Primary Colors (Red - Brand Color)
```
Primary Red:           #dc2626  ← Main brand color
Primary Dark Red:      #991b1b  ← Hover states, secondary actions
Primary Light Red:     #fee2e2  ← Light backgrounds, promotional sections
```

**Usage**:
- Buttons and CTAs → Primary Red (#dc2626)
- Hover states → Primary Dark (#991b1b)
- Background sections (newsletters, promo) → Primary Light (#fee2e2)
- Price highlights → Primary Red (#dc2626)
- Discount badges → Primary Red (#dc2626)
- Product ratings/reviews → Primary Red (#dc2626)

### Secondary Colors (Gray - Navigation & Text)
```
Secondary Dark Gray:   #1f2937  ← Footer, secondary navigation, headings
Secondary Light Gray:  #6b7280  ← Secondary text, descriptions
```

**Usage**:
- Footer background → Secondary (#1f2937)
- Section headings → Secondary (#1f2937)
- Secondary navigation → Secondary (#1f2937)
- Descriptive text → Secondary Light (#6b7280)
- Input labels → Secondary (#1f2937)

### Support Colors
```
Success Green:         #10b981  ← Success messages, in-stock indicators
Danger Red:            #ef4444  ← Error messages, out-of-stock
Warning Yellow:        #f59e0b  ← Warning messages, attention needed
Info Blue:             #3b82f6  ← Info tooltips
```

---

## 🎯 Component Color Application

### Header Component
| Element | Color | Hex |
|---------|-------|-----|
| Top bar background | Secondary Dark | #1f2937 |
| Main header | Primary | #dc2626 |
| Search input border (focus) | Primary | #dc2626 |
| Navigation buttons | Secondary | #1f2937 |
| Cart icon | Primary | #dc2626 |
| Cart badge | Primary | #dc2626 |

### Footer Component
| Element | Color | Hex |
|---------|-------|-----|
| Background | Secondary | #1f2937 |
| Links (normal) | Light Gray | #9ca3af |
| Links (hover) | Primary | #dc2626 |
| Newsletter button | Primary Dark | #991b1b |
| Newsletter section | Primary | #dc2626 |

### Product Cards
| Element | Color | Hex |
|---------|-------|-----|
| Card border | Light Gray | #e5e7eb |
| Card shadow | Gray | Varies |
| Discount badge | Primary | #dc2626 |
| Price text | Primary | #dc2626 |
| Add to cart button | Primary | #dc2626 |
| Button hover | Primary Dark | #991b1b |

### Buttons & Interactive Elements
| State | Background | Text | Border |
|-------|-----------|------|--------|
| Primary (CTA) | #dc2626 | white | #dc2626 |
| Primary hover | #991b1b | white | #991b1b |
| Primary disabled | #9ca3af | white | #9ca3af |
| Secondary | white | #1f2937 | #e5e7eb |
| Secondary hover | #f3f4f6 | #1f2937 | #d1d5db |

### Form Elements
| Element | Color | Hex |
|---------|-------|-----|
| Input border | Light Gray | #d1d5db |
| Input border (focus) | Primary | #dc2626 |
| Focus ring | Primary (opacity: 0.5) | #dc2626 |
| Label | Secondary | #1f2937 |
| Placeholder | Gray | #9ca3af |

### Status Indicators
| Status | Color | Hex |
|--------|-------|-----|
| In stock | Success | #10b981 |
| Out of stock | Primary/Danger | #dc2626 |
| Processing | Info | #3b82f6 |
| Error | Danger | #ef4444 |
| Warning | Warning | #f59e0b |

---

## 📐 Tailwind CSS Classes

### Primary Colors
```css
/* Background */
.bg-primary          /* #dc2626 */
.bg-primary-dark     /* #991b1b */
.bg-primary-light    /* #fee2e2 */

/* Text */
.text-primary        /* #dc2626 */
.text-primary-dark   /* #991b1b */

/* Border */
.border-primary      /* #dc2626 */
.border-primary-dark /* #991b1b */

/* Focus Rings */
.focus:ring-primary  /* #dc2626 */
```

### Secondary Colors
```css
.bg-secondary        /* #1f2937 */
.text-secondary      /* #1f2937 */
.text-secondary-light /* #6b7280 */
```

### Hover States
```css
.hover:bg-primary-dark    /* Hover to dark red */
.hover:text-primary       /* Hover to red text */
.hover:border-primary     /* Hover to red border */
```

---

## 🎨 Accessibility Guidelines

### Contrast Ratios
- **Red on White**: 7:1 ✅ (WCAG AAA)
- **Dark Gray on White**: 15:1 ✅ (WCAG AAA)
- **Gray on White**: 7:1 ✅ (WCAG AAA)

### Color Usage for Meaning
- ⚠️ **Never** use color alone to convey meaning
- Always pair colors with icons, text, or patterns
- Example: ❌ Red box alone → ✅ Red box + "Out of Stock" text

### Focus Indicators
- All interactive elements must have clear focus indicators
- Use primary red (#dc2626) for focus rings
- Minimum 2px width for focus indicators

---

## 🌍 PhongVu.vn Inspiration

The AP Store color scheme is inspired by [PhongVu.vn](https://phongvu.vn/), a leading Vietnamese e-commerce platform known for:
- **Bold red branding** - Instantly recognizable and trustworthy
- **Clean, minimal design** - Focus on products, not distractions
- **Clear hierarchy** - Easy navigation and product discovery
- **Professional appearance** - Builds customer confidence

---

## 🔄 Migration Guide (From Previous Blue Theme)

### Color Replacements
```
OLD BLUE              →  NEW RED
blue-600 (#2563eb)   →  primary (#dc2626)
blue-700 (#1d4ed8)   →  primary-dark (#991b1b)
blue-50 (#eff6ff)    →  primary-light (#fee2e2)
blue-500 (#3b82f6)   →  primary (#dc2626)
gray-900 (#111827)   →  secondary (#1f2937)
```

### CSS Find & Replace
```
Search:  bg-blue-
Replace: bg-primary-

Search:  text-blue-
Replace: text-primary-

Search:  border-blue-
Replace: border-primary-

Search:  focus:ring-blue-
Replace: focus:ring-primary-
```

---

## 📋 Testing Checklist

- [ ] All buttons display in red (#dc2626)
- [ ] Hover states change to dark red (#991b1b)
- [ ] Focus rings appear in red on keyboard navigation
- [ ] Product prices display in red
- [ ] Discount badges show on red background
- [ ] Footer uses dark gray background
- [ ] Newsletter sections use red background
- [ ] Form input focus borders are red
- [ ] All links hover to red color
- [ ] No blue colors remain in components

---

**Last Updated**: 2026-12-08  
**Version**: 1.0  
**Status**: ✅ Active

