import vine from '@vinejs/vine'

export const createMessageValidator = vine.compile(
  vine.object({
    receiverId: vine.number().positive(),
    videoId: vine.number().positive().optional(),
    subject: vine.string().trim().minLength(3).maxLength(120),
    content: vine.string().trim().minLength(5).maxLength(1500),
  })
)