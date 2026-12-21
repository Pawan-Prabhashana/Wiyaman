export type Category = "food" | "clothing" | "crafts" | "beauty" | "other";

export type Tone = "default" | "shorter" | "friendlier";

export type GenerateInput = {
  product: string;
  price?: string;
  details?: string[];
  occasion?: string;
  deliveryArea?: string;
  category: Category;
  tone: Tone;
  type: "post" | "fix";
  draft?: string; // only for type === "fix": the seller's own caption to improve
};

export type GenerateOutput = {
  caption: string;
  description: string;
  tagline: string;
};
