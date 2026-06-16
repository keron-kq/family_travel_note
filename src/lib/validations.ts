import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(6, "密码至少6位"),
});

export const registerSchema = z.object({
  name: z.string().min(1, "请输入昵称").max(50, "昵称不能超过50个字符"),
  email: z.string().email("请输入有效的邮箱地址"),
  password: z.string().min(6, "密码至少6位"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "两次输入的密码不一致",
  path: ["confirmPassword"],
});

export const tripSchema = z.object({
  title: z.string().min(1, "请输入旅行标题").max(100),
  description: z.string().optional(),
  city: z.string().min(1, "请输入目的地城市"),
  country: z.string().optional(),
  startDate: z.string().min(1, "请选择出发日期"),
  endDate: z.string().optional(),
});

export const momentSchema = z.object({
  title: z.string().min(1, "请输入节点标题").max(100),
  content: z.string().optional(),
  location: z.string().optional(),
  happenedAt: z.string().min(1, "请选择时间"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type TripInput = z.infer<typeof tripSchema>;
export type MomentInput = z.infer<typeof momentSchema>;
