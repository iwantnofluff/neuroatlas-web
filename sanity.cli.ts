import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "9dr5jdp2",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  },
});
