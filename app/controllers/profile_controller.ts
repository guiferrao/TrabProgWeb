import app from '@adonisjs/core/services/app'
import { randomUUID } from 'node:crypto'
import { updateProfileValidator } from '#validators/profile'
import type { HttpContext } from '@adonisjs/core/http'
import User from '#models/user'

export default class ProfilesController {
  async me({ auth, view }: HttpContext) {
    const user = auth.user!

    await user.load('videos', (query) => {
      query.orderBy('createdAt', 'desc')
    })

    return view.render('pages/profile/show', { user })
  }

  async edit({ auth, view }: HttpContext) {
    const user = auth.user!
    return view.render('pages/profile/edit', { user })
  }

  async update({ auth, request, response }: HttpContext) {
    const user = auth.user!
    const payload = await request.validateUsing(updateProfileValidator)

    if (payload.avatar) {
      const fileName = `${randomUUID()}.${payload.avatar.extname}`
      await payload.avatar.move(app.makePath('public/uploads'), {
        name: fileName,
      })
      user.avatarUrl = `/uploads/${fileName}`
    }

    if (payload.fullName !== undefined) {
      user.fullName = payload.fullName
    }

    if (user.isProvider) {
      user.serviceTitle = payload.serviceTitle || null
    }

    user.bio = payload.bio || null

    await user.save()

    return response.redirect('/perfil')
  }

  async show({ params, view }: HttpContext) {
    const user = await User.query()
      .where('username', params.username)
      .preload('videos', (query) => {
        query.where('visibility', 'public').orderBy('createdAt', 'desc')
      })
      .firstOrFail()

    return view.render('pages/profile/show', { user })
  }
}
