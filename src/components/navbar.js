export const NAV_LINKS = [
  { page: 'convert', label: 'המרה', href: '#/convert' },
  { page: 'presets', label: 'תבניות מיפוי', href: '#/presets' },
  { page: 'history', label: 'היסטוריה', href: '#/history' },
  { page: 'settings', label: 'הגדרות', href: '#/settings' },
];

/**
 * Register the reusable Alpine 'navbar' component.
 * @param {import('alpinejs').Alpine} Alpine
 */
export function registerNavbar(Alpine) {
  Alpine.data('navbar', () => ({
    links: NAV_LINKS,
    isActive(page) {
      return this.$store.router.current === page;
    },
    go(page) {
      this.$store.router.navigate(page);
    },
  }));
}
