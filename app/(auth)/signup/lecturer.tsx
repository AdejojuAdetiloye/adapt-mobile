import React from "react";

import { InstitutionSignupBody } from "../../../src/components/auth/InstitutionSignupBody";

export default function SignupLecturerScreen() {
  return (
    <InstitutionSignupBody
      mode="lecturer"
      formTitle="Lecturer registration"
      formSub="Create an account to upload teaching materials for your students."
    />
  );
}
