/** Price tools that are open to visitors. The others show "Coming soon". */
export const LIVE_TOOLS: ReadonlySet<string> = new Set(["/tools/pincode"]);
export const isLiveTool = (href: string): boolean => LIVE_TOOLS.has(href);

/** The calculators that use Admin > Calculators settings (stamp duty, charges, loan defaults). */
export const CALCULATOR_TOOLS = ["/tools/land-price", "/tools/emi", "/tools/price-analysis"] as const;
/** Admin > Calculators stays locked until at least one of these tools is open to visitors. */
export const calculatorsLive = CALCULATOR_TOOLS.some(isLiveTool);
