import vine from '@vinejs/vine'

export const updateProfileValidator = vine.compile(
  vine.object({
    fullName: vine.string().trim().minLength(2).maxLength(100).optional(),
    serviceTitle: vine.string().trim().maxLength(60).nullable().optional(),
    bio: vine.string().trim().maxLength(500).nullable().optional(),
    avatar: vine
      .file({
        size: '5mb',
        extnames: ['jpg', 'jpeg', 'png', 'webp'],
      })
      .optional(),
  })
)