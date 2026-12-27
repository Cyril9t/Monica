import {z} from "zod"

export const registrationSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(100),
  lastName: z.string().trim().min(1, "Last name is required").max(100),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .refine((password) => Buffer.byteLength(password, "utf8") <= 72, {
      message: "Password must be at most 72 bytes",
    }),
});


export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(1).max(1024),
})

export const userSearchQuerySchema = z.object({
  search: z.string().trim().min(1, "Search is required").max(100),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export const profileUpdateSchema = z.object({
  firstName: z.string().trim().min(1, "First name cannot be empty").max(100).optional(),
  lastName: z.string().trim().min(1, "Last name cannot be empty").max(100).optional(),
  avatarUrl: z.union([z.url().max(2048), z.literal("")]).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  phoneNumber: z.string().trim().max(32).nullable().optional(),
}).strict().refine((data) => Object.keys(data).length > 0, {
  message: "At least one profile field must be provided",
});


export const refreshClaimsSchema = z.object({
  sub: z.uuid(),
  type: z.literal("refresh"),
  jti: z.uuid(),
  exp: z.number().int().positive(),
});

export const accessClaimsSchema = z.object({
  sub: z.uuid(),
  type: z.literal("access"),
});

export const directConversationSchema = z.object({
  recipientId: z.string().min(1, "Recipient ID is required"),
});

export const messageSchema = z.object({
  content: z.string().trim().min(1).max(5000),
});


export const editMessageSchema = z.object({
  content: z.string().trim().min(1).max(5000),
});