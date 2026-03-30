export const prepareOverlayAnchor = <T extends HTMLElement>(element: T): T => {
  element.blur();
  return element;
};
