import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "src/graphql/schema.graphql",
  documents: "src/graphql/operations/**/*.graphql",
  generates: {
    "src/graphql/generated/": {
      preset: "client",
      presetConfig: { fragmentMasking: false },
      config: {
        strictScalars: true,
        defaultScalarType: "unknown",
        enumsAsTypes: true,
        scalars: {
          DateTime: { input: "string", output: "string" },
          MinorUnitAmount: { input: "number", output: "number" },
        },
      },
    },
  },
};

export default config;
