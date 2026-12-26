// test stub for react: createElement returns a plain tree so a component can be called and inspected without React
export const Fragment = "Fragment";
export const createElement = (type, props, ...children) => ({ type, props: props ?? {}, children });
