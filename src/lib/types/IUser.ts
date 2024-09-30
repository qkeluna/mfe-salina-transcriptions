/* eslint-disable import/no-extraneous-dependencies */

import { AccessToken, UserSchema } from "@/schema/user";
import { z } from "zod";

export type IUser = z.infer<typeof UserSchema>;
export type IUserAccessToken = z.infer<typeof AccessToken>;
