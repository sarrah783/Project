import { redirect } from "next/navigation";
import { BACKEND_URL } from "./constants";
import { FormState, LoginFormSchema, SignupFormSchema } from "./zod";
import { createsession, updatetoken } from "./session";

export async function signUp(
  state: FormState,
  formData: FormData
): Promise<FormState> {
  // Validation des champs
  const validationFields = SignupFormSchema.safeParse({
    firstname: formData.get("firstname"),
    lastname: formData.get("lastname"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
  });

  // Retour des erreurs de validation
  if (!validationFields.success) {
    return {
      error: validationFields.error.flatten().fieldErrors,
    };
  }

  // Envoi de la requête de signup
  const response = await fetch(`${BACKEND_URL}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(validationFields.data),
  });

  // Vérification de la réponse
  if (response.ok) {
    redirect("/signin"); // redirige si la requête réussit
  } else {
    return {
      message:
        response.status === 409
          ? "The user already exists!"
          : response.statusText,
    };
  }
}


export async function signIn(
    state: FormState,
    formData: FormData
  ): Promise<FormState> {
    const validatedFields = LoginFormSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });
  
    if (!validatedFields.success) {
      return {
        error: validatedFields.error.flatten().fieldErrors,
      };
    }
  
    const response = await fetch(
      `${BACKEND_URL}/auth/signin`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(validatedFields.data),
      }
    );
  
    if (response.ok) {
      const result = await response.json();
      await createsession({
        user:{
            id:result.id,
            firstname:result.firstname,
            lastname:result.lastname,
            email:result.email,
            role:result.role,
        },
        accessToken:result.accessToken,
        refreshToken:result.refreshToken
      });
        redirect("/");
   
  }
  else{
    return{
        message:
        response.status===401?"Invalid credentials!":response.statusText
    }
  }
}
 export const refreshtoken=async(oldRefreshToken:string)=>{
  try{
    const response = await fetch(`${BACKEND_URL}/auth/refresh`,{
      method:"POST",
      body:JSON.stringify({
        refresh:oldRefreshToken
      })
    })
    if(!response.ok){
      throw new Error("failed to refresh")
    }
    const {accessToken,refreshToken}=await response.json();
    //update session
    const updateres=await fetch("http://localhost:3000/api/auth/update",{
      method:"POST",
      body:JSON.stringify({
      accessToken,
      refreshToken,
    }),});
    if(!updateres.ok)throw new Error("failed to update the token ");
    return accessToken;

  }catch(error){
    console.error("Refresh token failed:",error);
    return null;
  }
 };
