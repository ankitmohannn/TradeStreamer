import { z } from "zod";

// Base broker configuration schema
export const baseBrokerConfigSchema = z.object({
  broker: z.enum(["dhan", "groww", "zerodha"], {
    required_error: "Please select a broker",
  }),
  clientId: z
    .string()
    .min(1, "Client ID is required")
    .regex(/^[a-zA-Z0-9_-]+$/, "Client ID can only contain letters, numbers, hyphens, and underscores"),
  apiKey: z
    .string()
    .min(10, "API Key must be at least 10 characters")
    .max(500, "API Key is too long"),
});

// Dhan-specific validation
export const dhanConfigSchema = baseBrokerConfigSchema.extend({
  broker: z.literal("dhan"),
  accessToken: z
    .string()
    .min(1, "Access Token is required for Dhan")
    .max(1000, "Access Token is too long"),
  apiSecret: z.string().optional(),
});

// Groww-specific validation
export const growwConfigSchema = baseBrokerConfigSchema.extend({
  broker: z.literal("groww"),
  apiSecret: z
    .string()
    .min(10, "API Secret is required for Groww")
    .max(500, "API Secret is too long"),
  accessToken: z.string().optional(),
});

// Zerodha-specific validation
export const zerodhaConfigSchema = baseBrokerConfigSchema.extend({
  broker: z.literal("zerodha"),
  apiSecret: z
    .string()
    .min(10, "API Secret is required for Zerodha")
    .max(500, "API Secret is too long"),
  accessToken: z.string().optional(),
});

// Union type for all broker configurations
export const brokerConfigSchema = z.discriminatedUnion("broker", [
  dhanConfigSchema,
  growwConfigSchema,
  zerodhaConfigSchema,
]);

// Type exports
export type BrokerConfig = z.infer<typeof brokerConfigSchema>;
export type DhanConfig = z.infer<typeof dhanConfigSchema>;
export type GrowwConfig = z.infer<typeof growwConfigSchema>;
export type ZerodhaConfig = z.infer<typeof zerodhaConfigSchema>;

// Validation helper function
export function validateBrokerConfig(data: unknown): {
  success: boolean;
  data?: BrokerConfig;
  errors?: z.ZodError;
} {
  try {
    const validatedData = brokerConfigSchema.parse(data);
    return { success: true, data: validatedData };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, errors: error };
    }
    throw error;
  }
}

// Format validation errors for display
export function formatValidationErrors(errors: z.ZodError): string[] {
  return errors.errors.map((error) => {
    const path = error.path.join(".");
    return `${path}: ${error.message}`;
  });
}