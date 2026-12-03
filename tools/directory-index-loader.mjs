export async function resolve(specifier, context, nextResolve) {
  try {
    return await nextResolve(specifier, context);
  } catch (error) {
    if (error?.code !== "ERR_UNSUPPORTED_DIR_IMPORT") {
      throw error;
    }
    const indexSpecifier = `${specifier.replace(/\/+$/, "")}/index.js`;
    try {
      return await nextResolve(indexSpecifier, context);
    } catch {
      throw error;
    }
  }
}
