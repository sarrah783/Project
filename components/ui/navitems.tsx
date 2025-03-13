import { useEffect, useState } from "react";
import { getSession } from "@/lib/session";
import Link from "next/link";
import { Session } from "@/lib/session"; // Import the Session type

const SignInButton = () => {
  const [session, setSession] = useState<Session | null>(null); // Properly type session as Session or null

  useEffect(() => {
    // Fetch session asynchronously in useEffect
    const fetchSession = async () => {
      const sessionData = await getSession();
      setSession(sessionData);
    };

    fetchSession();
  }, []); // Empty dependency array ensures it runs once when the component mounts

  if (!session) {
    return (
      <div className="flex items-center gap-2 ml-auto">
        <Link href={"/signin"}>Sign In</Link>
        <Link href={"/signup"}>Sign Up</Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 ml-auto">
      {session.user ? (
        <>
          <p>{session.user.firstname}</p>
          <a href={"/api/auth/signout"}>Sign Out</a>
        </>
      ) : (
        <Link href={"/signin"}>Sign In</Link>
      )}
    </div>
  );
};

export default SignInButton;
