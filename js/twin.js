// JSON -> TypeScript Interface & Base64URL Encoder
window.TwinGen = (() => {
  function toTsType(val) {
    if (val === null) return "null";
    if (Array.isArray(val)) return val.length ? `${toTsType(val[0])}[]` : "unknown[]";
    if (typeof val === "object") {
      const fields = Object.entries(val).map(([k, v]) => `  ${k}: ${toTsType(v)};`);
      return `{\n${fields.join("\n")}\n}`;
    }
    return typeof val;
  }

  function toTsInterface(obj, name = "ApiItem") {
    const lines = [`export interface ${name} {`];
    for (const [k, v] of Object.entries(obj)) {
      lines.push(`  ${k}: ${toTsType(v)};`);
    }
    lines.push("}");
    return lines.join("\n");
  }

  function encodeB64Url(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = "";
    for (const b of bytes) bin += String.fromCharCode(b);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  return { toTsInterface, encodeB64Url };
})();
