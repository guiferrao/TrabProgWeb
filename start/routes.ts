/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import { middleware } from '#start/kernel'
import { controllers } from '#generated/controllers'
import router from '@adonisjs/core/services/router'

const RegistersController = () => import('#controllers/registers_controller')
const VideosController = () => import('#controllers/videos_controller')
const UsersAdminController = () => import('#controllers/users_admins_controller')
const ProfilesController = () => import('#controllers/profile_controller')
const MessagesController = () => import('#controllers/messages_controller')

router.get('/', [controllers.Session, 'create']).as('home')

router
  .group(() => {
    router.get('login', [controllers.Session, 'create'])
    router.post('login', [controllers.Session, 'store']).as('session.store')

    router.get('/cadastro', [RegistersController, 'create'])
    router.post('/cadastro', [RegistersController, 'store'])
  })
  .use(middleware.guest())

router
  .group(() => {
    router.post('logout', [controllers.Session, 'destroy'])
    router.get('/perfil', [ProfilesController, 'me']).as('profile.me')
    router.get('/perfil/editar', [ProfilesController, 'edit']).as('profile.edit')
    router.post('/perfil/editar', [ProfilesController, 'update']).as('profile.update')
    router.post('/videos/:id/delete', [VideosController, 'destroy']).as('videos.destroy')
    router.get('/mensagens', [MessagesController, 'index']).as('messages.index')
    router.post('/mensagens', [MessagesController, 'store']).as('messages.store')
    router.get('/mensagens/dock', [MessagesController, 'dock']).as('messages.dock')
    router.post('/mensagens/ler', [MessagesController, 'markAsRead']).as('messages.read')
  })
  .use(middleware.auth())

router
  .group(() => {
    router.get('/videos/enviar', [VideosController, 'create'])
    router.post('/videos', [VideosController, 'store'])
  })
  .use([middleware.auth(), middleware.provider()])

router.get('/videos', [VideosController, 'index'])
router.get('/videos/:id', [VideosController, 'show'])
router.get('/videos/:id/media', [VideosController, 'media']).as('videos.media')
router.get('/perfil/:username', [ProfilesController, 'show']).as('profile.show')

router
  .group(() => {
    router.get('/admin/videos', [VideosController, 'adminIndex'])
    router
      .post('/admin/videos/:id/delete', [VideosController, 'destroy'])
      .as('admin.videos.destroy')
    router.get('/admin/users', [UsersAdminController, 'index'])
  })
  .use([middleware.auth(), middleware.admin()])
