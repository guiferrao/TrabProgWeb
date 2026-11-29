import Message from '#models/message'
import { createMessageValidator } from '#validators/message'
import type { HttpContext } from '@adonisjs/core/http'

export default class MessagesController {
  async index({ auth, view }: HttpContext) {
    const user = auth.user!

    const receivedMessages = await Message.query()
      .where('receiverId', user.id)
      .preload('sender')
      .preload('video')
      .orderBy('createdAt', 'desc')

    const sentMessages = await Message.query()
      .where('senderId', user.id)
      .preload('receiver')
      .preload('video')
      .orderBy('createdAt', 'desc')

    // Marca as mensagens recebidas como lidas ao abrir a caixa de entrada
    await Message.query()
      .where('receiverId', user.id)
      .where('isRead', false)
      .update({ isRead: true })

    return view.render('pages/messages/index', {
      receivedMessages,
      sentMessages,
    })
  }

  async store({ auth, request, response }: HttpContext) {
    const sender = auth.user!
    const payload = await request.validateUsing(createMessageValidator)

    // Impede que o usuário envie proposta para si mesmo
    if (payload.receiverId === sender.id) {
      return response.redirect('/videos')
    }

    await Message.create({
      senderId: sender.id,
      receiverId: payload.receiverId,
      videoId: payload.videoId || null,
      subject: payload.subject,
      content: payload.content,
      isRead: false,
    })

    return response.redirect('/mensagens')
  }
}