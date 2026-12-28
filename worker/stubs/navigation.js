// next/navigation, when the Worker draws a page: which page it is drawing.
let path = '/';
export const setPath = (p) => { path = p; };
export const usePathname = () => path;
