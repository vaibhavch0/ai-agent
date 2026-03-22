import { inngest } from "../client";
import User from "../../models/user.model"
import { NonRetriableError } from "inngest";
import { sendMail } from "../../utils/nodemailer";
import { err } from "inngest/types";

export const userSingup = new inngest.createFunction(
    { id: "on-user-singup", retries: 2 },
    { event: "user/signup" },
    async ({ event, step }) => {
        try {
            const { email } = event.data
            const user = await step.run("get-user-email", async () => {
                const userObject = await User.findOne({ email })

                if (!userObject) {
                    throw new NonRetriableError(" user no longer exists ")
                }
                return userObject
            })
            await step.run("send-welcome-email", async () => {
                const subject = ` Welcome to the App `
                const message = ` Hi
            \n\n
            THANKS FOR SINGING UP, We're glad to have you onboard!
            `
                await sendMail(user.email, subject, message)
            })

            return {success: true}
        } catch (error) {
            console.log("error in running step ", error.message)
            return {success: false}
        }
    }
)