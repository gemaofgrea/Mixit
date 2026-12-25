import { randomInt, createHash } from "node:crypto";

const generateOtp = () => {
  const otp = randomInt(100000, 999999).toString();
  const hashOtp = createHash("sha256").update(otp).digest("hex");
  return { otp, hashOtp };
};

export { generateOtp };
export default generateOtp;
