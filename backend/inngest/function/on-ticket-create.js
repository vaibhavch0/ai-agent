import { inngest } from "../client";
import Ticket from "../../models/ticket.js"
import { NonRetriableError, step } from "inngest";
import User from "../../models/user.model";
import { sendMail } from "../../utils/nodemailer";
import ticket from "../../models/ticket.js";
import ticketAgent from "../../utils/ai";

export const onTicketCreated= inngest.createFunction(
     { id: "on-ticket-created", retries: 2 },
    { event: "ticket/created" },
    async({event,step})=>{
        try {
          const{ticketId}= event.data   
        const ticket =await step.run("fetch-ticket", async()=>{
            const ticketObject = await Ticket.findById(ticketId)
          if(!ticketObject){
            throw NonRetriableError("ticket not found")
          }
          return ticketObject 
          })
        const updateTicket= await step.run("update-ticket-status", async()=>{
            await Ticket.findByIdAndUpdate(ticket._id,{ status: "TODO"})
        })

       const aiResponse= await ticketAgent(ticket)

       const relatedSkills =await step.run("ai-processing",async()=>{
        let skills=[];
        if(aiResponse){
            await Ticket.findByIdAndUpdate(ticket._id,{
                priority:!["low","meduim","high"].includes(aiResponse.priority)? "medium" : aiResponse.priority,
                helpfulNotes: aiResponse.helpfulNotes,
                status:"IN_PROGRESS",
                relatedSkills: aiResponse.relatedSkills, 
            
            })
            skills: aiResponse.skills
        }
        return skills
       })
       const moderator = await step.run("assign-moderator", async()=>{
        let user= await User.findOne({
            role: "moderator",
            skills:{
                $elemMatch:{
                    $regex: relatedSkills.join("|"),
                    $option: "i",
                },
            },
        });
        if(!user){
            user= await User.findOne({ role:"adim"})
        }
        await Ticket.findByIdAndUpdate(ticket._id,{
            assignedTo : user?._id || null
        })
        return user
       })
         await step.run("send-notification-email", async()=>{
            const user = await moderator;
            if(user){
                await sendMail({
                    to: user.email,
                    subject: "New Ticket Assigned",
                    text: `You have been assigned a new ticket: ${ticket.title}`
                })
            }
        })

        return {success : true}


        } catch (err) {
           console.error("X, Error running the step", err.message);
           return {success: false}
        }
    }
)