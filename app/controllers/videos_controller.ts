import Video from '#models/video'
import type { HttpContext } from '@adonisjs/core/http'
import app from '@adonisjs/core/services/app'
import { randomUUID } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { stat, unlink } from 'node:fs/promises'
import { extname } from 'node:path'

const videoDirectory = 'storage/videos'

export default class VideosController {
  async create({ view }: HttpContext) {
    return view.render('pages/videos/create')
  }

  async store({ request, response, auth }: HttpContext) {
    const data = request.only(['title', 'description', 'category', 'visibility'])

    const videoFile = request.file('video', {
      size: '100mb',
      extnames: ['mp4', 'webm'],
    })

    const extension = videoFile?.extname
    if (!videoFile?.isValid || (extension !== 'mp4' && extension !== 'webm')) {
      return response.badRequest('Por favor, envie um arquivo de vídeo válido (MP4 ou WebM).')
    }

    const fileName = `${randomUUID()}.${extension}`
    await videoFile.move(app.makePath(videoDirectory), { name: fileName })

    const user = auth.user!
    await user.related('videos').create({
      title: data.title,
      description: data.description,
      category: data.category,
      visibility: data.visibility || 'public',
      videoUrl: fileName,
    })

    return response.redirect('/videos')
  }

  async index({ request, view }: HttpContext) {
    const search = request.input('search')

    const query = Video.query()
      .where('visibility', 'public')
      .preload('user')
      .orderBy('createdAt', 'desc')

    if (search) {
      query.andWhere((q) => {
        q.where('title', 'like', `%${search}%`)
          .orWhere('category', 'like', `%${search}%`)
          .orWhere('description', 'like', `%${search}%`)
      })
    }

    const videos = await query
    return view.render('pages/videos/index', { videos, search })
  }

  async show({ params, auth, response, view }: HttpContext) {
    response.header('Cache-Control', 'private, no-store')

    const video = await Video.query()
      .where('id', params.id)
      .withScopes((scopes) => scopes.viewableBy(auth.user))
      .preload('user')
      .firstOrFail()

    video.views += 1
    await video.save()

    return view.render('pages/videos/show', { video })
  }

  async media({ params, auth, request, response }: HttpContext) {
    response.header('Cache-Control', 'private, no-store')

    const video = await Video.query()
      .where('id', params.id)
      .withScopes((scopes) => scopes.viewableBy(auth.user))
      .firstOrFail()

    const filePath = app.makePath(videoDirectory, video.videoUrl)
    response.header('Accept-Ranges', 'bytes')

    const range =
      request.method() === 'GET' && !request.header('if-range')
        ? /^bytes=(\d*)-(\d*)$/i.exec(request.header('range') ?? '')
        : null

    if (!range || (!range[1] && !range[2])) {
      return response.download(filePath, false)
    }

    const file = await stat(filePath).catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return null
      throw error
    })
    if (!file?.isFile()) return response.notFound()

    const [, startText, endText] = range
    const start = startText ? Number(startText) : Math.max(file.size - Number(endText), 0)
    const end = startText && endText ? Math.min(Number(endText), file.size - 1) : file.size - 1

    if (start > end) {
      response.header('Content-Range', `bytes */${file.size}`)
      return response.status(416).send(null)
    }

    response.type(extname(filePath))
    response.header('Content-Range', `bytes ${start}-${end}/${file.size}`)
    response.header('Content-Length', end - start + 1)
    return response.status(206).stream(createReadStream(filePath, { start, end }))
  }

  async adminIndex({ view }: HttpContext) {
    const videos = await Video.query().preload('user').orderBy('createdAt', 'desc')
    return view.render('pages/admin/videos', { videos })
  }

  async destroy({ params, auth, response, request }: HttpContext) {
    const user = auth.user!
    const video = await Video.findOrFail(params.id)

    if (video.userId !== user.id && user.role !== 'admin') {
      return response.redirect('/videos')
    }

    await unlink(app.makePath(videoDirectory, video.videoUrl)).catch(
      (error: NodeJS.ErrnoException) => {
        if (error.code !== 'ENOENT') throw error
      }
    )

    await video.delete()

    const referer = request.header('referer') || ''
    if (referer.includes('/admin')) {
      return response.redirect('/admin/videos')
    }

    return response.redirect('/perfil')
  }
}
