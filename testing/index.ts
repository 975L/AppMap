// The stubs are read as sources in this repository, compiled once installed
const extension = import.meta.url.endsWith(".ts") ? "ts" : "js";

// The stub of the map, to spread in AppCore's installStubs() (module name => file URL)
export const stubs: Record<string, string> = {
  "@maplibre/maplibre-react-native": new URL(`./stubs/maplibre-react-native.${extension}`, import.meta.url).href,
};
