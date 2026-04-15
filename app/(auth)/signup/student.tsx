import React from "react";

import { InstitutionSignupBody } from "../../../src/components/auth/InstitutionSignupBody";

export default function SignupStudentScreen() {
  return (
    <InstitutionSignupBody
      mode="student"
      formTitle="Create your Adapt AI account"
      formSub="Enter your school and department in your own words — no need to pick from a list."
    />
  );
}
