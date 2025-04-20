import { z } from "zod";

// FormState Type for generic user
export type FormState =
  | {
      error?: {
        firstname?: string[];
        lastname?: string[];
        email?: string[];
        phone?: string[];
        password?: string[];
        cin?: string[];
        dateOfBirth?: string[];
        address?: string[];
        profession?: string[];
      };
      message?: string;
    }
  | undefined;

  export type FormStatelawyer =
  | {
      error?: {
        firstname?: string[];
        lastname?: string[];
        email?: string[];
        phone?: string[];
        password?: string[];
        file?: string[];
        image?: string[];
        licenseNumber?: string[];
        description?: string[];
        website?: string[];
        categoryId?: string[];
      };
      message?: string;
    }
  | undefined;

  const baseUserSchema = {
    firstname: z
      .string()
      .min(2, { message: "First name must be at least 2 characters long." })
      .trim(),
    lastname: z
      .string()
      .min(2, { message: "Last name must be at least 2 characters long." })
      .trim(),
    email: z
      .string()
      .email({ message: "Please enter a valid email." })
      .trim(),
    phone: z
      .string()
      .regex(/^\+?\d{8,15}$/, { message: "Enter a valid phone number." })
      .trim(),
    password: z
      .string()
      .min(8, { message: "Be at least 8 characters long" })
      .regex(/[a-zA-Z]/, { message: "Contain at least one letter." })
      .regex(/[0-9]/, { message: "Contain at least one number." })
      .regex(/[^a-zA-Z0-9]/, { message: "Contain at least one special character." })
      .trim(),
    image: z
      .instanceof(File)
      .refine((file) => file.size <= 5 * 1024 * 1024, {
        message: "Image file must be less than 5MB",
      })
      .optional(),
  };
  
 // Client-specific schema
const clientSchema = {
  cin: z
    .string()
    .min(8, { message: "CIN must be at least 8 characters long." })
    .max(20, { message: "CIN must be at most 20 characters long." })
    .trim(),
  dateOfBirth: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), { message: "Invalid date format" })
    .refine((val) => new Date(val) < new Date(), { message: "Date must be in the past" }),
  address: z
    .string()
    .min(5, { message: "Address must be at least 5 characters long." })
    .max(100, { message: "Address must be at most 100 characters long." })
    .trim(),
  profession: z
    .string()
    .min(2, { message: "Profession must be at least 2 characters long." })
    .max(50, { message: "Profession must be at most 50 characters long." })
    .trim(),
};

export const SignupFormSchema = z.object({
  ...baseUserSchema,
  ...clientSchema,
});


  export const LawyerSignupSchema = z.object({
    ...baseUserSchema,
    licenseNumber: z.string().min(1, "License number is required"),
    description: z.string().min(10, "Description is too short"),
    categoryId: z
  .string()
  .min(1, "Category is required")
  .refine((val) => val !== "", { message: "Category is required" }),
    website: z.string().url("Invalid URL").optional(),
    file: z
      .instanceof(File)
      .refine((file) => file.size <= 5 * 1024 * 1024, {
        message: "License file must be less than 5MB",
      })
      .optional(), 
  });
  


export const LoginFormSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email." }),
  password: z
    .string()
    .min(1, {
      message: "Password field must not be empty.",
    }),
});
export const ForgotPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});
export enum Role {
  ADMIN = "ADMIN",
  LAWYER="LAWYER",
  CLIENT = "CLIENT",
  ASSISSTANT="ASSISSTANT"
}
export enum ParticipantsType {
LAWYER="LAWYER",
EXPERT="EXPERT",
BAILIFF="BAILIFF"
}
export enum CaseType{
  CONTENTIOUS= "CONTENTIOUS",
  JURIDICAL="JURIDICAL"
}
