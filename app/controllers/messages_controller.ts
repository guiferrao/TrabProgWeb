import Message from '#models/message'
import Video from '#models/video'
import { createMessageValidator } from '#validators/message'
import type { HttpContext } from '@adonisjs/core/http'

export default class MessagesController {
  async index({ auth, view }: HttpContext) {
    const user = auth.user!

    const receivedMessages = await Message.query()
      .where('receiverId', user.id)
      .preload('sender')
      .preload('video', (query) => query.withScopes((scopes) => scopes.viewableBy(user)))
      .orderBy('createdAt', 'desc')

    const sentMessages = await Message.query()
      .where('senderId', user.id)
      .preload('receiver')
      .preload('video', (query) => query.withScopes((scopes) => scopes.viewableBy(user)))
      .orderBy('createdAt', 'desc')

    await Message.query()
      .where('receiverId', user.id)
      .where('isRead', false)
      .update({ isRead: true })

    return view.render('pages/messages/index', {
      receivedMessages,
      sentMessages,
    })
  }

  async dock({ auth, response }: HttpContext) {
    const user = auth.user!

    const messages = await Message.query()
      .where((query) => {
        query.where('receiverId', user.id).orWhere('senderId', user.id)
      })
      .preload('sender')
      .preload('receiver')
      .preload('video', (query) => query.withScopes((scopes) => scopes.viewableBy(user)))
      .orderBy('createdAt', 'desc')

    const unreadCount = messages.filter((m) => m.receiverId === user.id && !m.isRead).length

    return response.json({
      currentUserId: user.id,
      unreadCount,
      messages: messages.map((m) => ({
        id: m.id,
        subject: m.subject,
        content: m.content,
        isRead: m.isRead,
        createdAt: m.createdAt.toFormat('dd/MM HH:mm'),
        video: m.video ? { id: m.video.id, title: m.video.title } : null,
        sender: {
          id: m.sender.id,
          name: m.sender.fullName || m.sender.username,
          username: m.sender.username,
        },
        receiver: {
          id: m.receiver.id,
          name: m.receiver.fullName || m.receiver.username,
          username: m.receiver.username,
        },
      })),
    })
  }

  async markAsRead({ auth, response }: HttpContext) {
    const user = auth.user!

    await Message.query()
      .where('receiverId', user.id)
      .where('isRead', false)
      .update({ isRead: true })

    return response.json({ ok: true })
  }

  async store({ auth, request, response }: HttpContext) {
    const sender = auth.user!
    const payload = await request.validateUsing(createMessageValidator)

    if (payload.receiverId === sender.id) {
      return response.redirect().back()
    }

    if (payload.videoId) {
      await Video.query()
        .where('id', payload.videoId)
        .withScopes((scopes) => scopes.viewableBy(sender))
        .firstOrFail()
    }

    await Message.create({
      senderId: sender.id,
      receiverId: payload.receiverId,
      videoId: payload.videoId || null,
      subject: payload.subject,
      content: payload.content,
      isRead: false,
    })

    return response.redirect().back()
  }
}
