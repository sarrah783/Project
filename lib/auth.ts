import { redirect } from "next/navigation";
import { BACKEND_URL } from "./constants";
import { ForgotPasswordSchema, FormState, FormStatelawyer, LawyerSignupSchema, LoginFormSchema, Role, SignupFormSchema } from "./zod";
import { createsession, updatetoken } from "./session";

export async function signUp(
  state: FormState,
  formData: FormData
): Promise<FormState> {
  const validationFields = SignupFormSchema.safeParse({
    firstname: formData.get("firstname"),
    lastname: formData.get("lastname"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    cin: formData.get("cin"),
    dateOfBirth: formData.get("dateOfBirth"),
    address: formData.get("address"),
    profession: formData.get("profession"),
  });


  if (!validationFields.success) {
    return {
      error: validationFields.error.flatten().fieldErrors,
    };
  }


  const response = await fetch(`${BACKEND_URL}/auth/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(validationFields.data),
  });

  if (response.ok) {
    redirect("/signin"); 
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

  const response = await fetch(`${BACKEND_URL}/auth/signin`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(validatedFields.data),
  });

  if (response.ok) {
    const result = await response.json();

    // Create session using updated structure
    await createsession({
      user: {
        id: result.id,
        firstname: result.firstname,
        lastname: result.lastname,
        email: result.email,
        role:result.role,
      },
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  

    // Redirect after creating session
    redirect("/");

  } else {
    return {
      message: response.status === 401 ? "Invalid credentials!" : response.statusText,
    };
  }
}

export const refreshtoken = async (oldRefreshToken: string) => {
  try {
    const response = await fetch(`${BACKEND_URL}/auth/refresh`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh: oldRefreshToken }),
    });
    console.log("Refresh response status:", response.status);  

    if (!response.ok) {
      throw new Error("Failed to refresh token");
    }
    const { accessToken, refreshToken } = await response.json();
    const updateres = await fetch("http://localhost:3000/api/auth/update", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        accessToken,
        refreshToken,
      }),
    });

    if (!updateres.ok) throw new Error("Failed to update the token");

    return accessToken;
  } catch (error) {
    console.error("Error during refresh token process:", error);
    return null;
  }
};

export async function signupLawyer(state: FormStatelawyer, formData: FormData): Promise<FormStatelawyer> {
  // Prepare the data exactly as your backend expects
  const submission = {
    firstname: formData.get('firstname'),
    lastname: formData.get('lastname'),
    email: formData.get('email'),
    password: formData.get('password'),
    licenseNumber: formData.get('licenseNumber'),
    description: formData.get('description'),
    category: formData.get('category'), // Changed from categoryId to category
    website: formData.get('website') || '',
  }

  // Get files separately
  const files = formData.getAll('documents')

  console.log('Submitting to backend:', {
    ...submission,
    documents: files.length
  })

  try {
    // Create new FormData for the API call
    const apiFormData = new FormData()
    
    // Append all regular fields
    Object.entries(submission).forEach(([key, value]) => {
      if (value !== null && value !== undefined) {
        apiFormData.append(key, value as string)
      }
    })

    // Append all files
    files.forEach(file => {
      apiFormData.append('documents', file)
    })

    const response = await fetch(`${BACKEND_URL}/auth/signup_lawyer`, {
      method: 'POST',
      body: apiFormData // Send as FormData to maintain file uploads
    })

    if (!response.ok) {
      const errorData = await response.json()
      console.error('Backend error:', errorData)
      return {
        message: errorData.message || 'Registration failed',
        error: errorData.errors || {}
      }
    }

    // Handle successful response
    const data = await response.json()
    return { 
      message: 'Registration successful!',
   
    }
  } catch (error) {
    console.error('Network error:', error)
    return { message: 'Network error occurred' }
  }
}

/*-------------------------------------------------------------------RESET and Forget PASSWORD ----------------------------------------------------------------
export async function resetPassword(token: string, password: string, email: string): Promise<any> {
  if (!password) {
    return { message: 'Password is required.' };
  }

  if (!token) {
    return { message: 'Invalid or missing token.' };
  }

  try {

    const response = await fetch(`${BACKEND_URL}/auth/reset-password`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ password, token }),
    });

    if (!response.ok) {
      const errorMessage = await response.text();
      return { message: errorMessage || 'An error occurred while resetting the password.' };
    }

  
    const loginResponse = await fetch(`${BACKEND_URL}/auth/signin`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    if (loginResponse.ok) {
      const result = await loginResponse.json();

   
      await createsession({
        user: {
          id: result.id,
          firstname: result.firstname,
          lastname: result.lastname,
          email: result.email,
          role: result.role,
        },
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });

      redirect("/"); 
    } else {
      return { message: 'Login failed after password reset.' };
    }

    return { message: 'Password reset successful' };
  } catch (error) {
    console.error('Password reset failed:', error);
    return { message: 'An error occurred while resetting the password.' };
  }
}

export const forgotPassword = async (email: string) => {
  try {
    const response = await fetch(`${BACKEND_URL}/auth/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    if (!response.ok) {
      throw new Error("Failed to send reset password request");
    }

    return await response.json();
  } catch (error) {
    console.error("Error in forgotPassword:", error);
    throw error;
  }
};----------------------------------------------------------------------------------------------------------*/








