import { z } from "zod";

export const isoDateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .brand<"IsoDate">();
export const tickerSchema = z
  .string()
  .regex(/^[A-Z][A-Z0-9.\-]{0,9}$/)
  .brand<"Ticker">();
export const buySchema = z.object({
  id: z.string(),
  ticker: tickerSchema,
  boughtOn: isoDateSchema,
  amountUsd: z.number().positive(), // invested amount; shares derived from close on boughtOn
});
export const closePointSchema = z.object({
  date: isoDateSchema,
  close: z.number().positive(),
});
export const demoPortfolioSchema = z.object({
  name: z.string(),
  asOf: isoDateSchema,
  buys: z.array(buySchema).min(1),
  closes: z.record(tickerSchema, z.array(closePointSchema).min(1)), // monthly, ascending
});
export type IsoDate = z.infer<typeof isoDateSchema>;
export type Ticker = z.infer<typeof tickerSchema>;
export type Buy = z.infer<typeof buySchema>;
export type DemoPortfolio = z.infer<typeof demoPortfolioSchema>;
