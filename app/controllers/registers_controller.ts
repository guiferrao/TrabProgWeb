import User from '#models/user'
import { signupValidator  } from '#validators/user'
import { type HttpContext } from '@adonisjs/core/http'

export default class RegistersController {
    async create({ view }: HttpContext) {
        return view.render('pages/users/create')
    }

    async store({ request, response, auth }: HttpContext) {
        const payload = await request.validateUsing(signupValidator)

        const isProvider = Boolean(payload.isProvider)

        const user = await User.create({
            fullName: payload.fullName,
            username: payload.username,
            email: payload.email,
            password: payload.password,
            isProvider,
             role: isProvider ? 'provider' : 'user',
        })

        await auth.use('web').login(user)

        return response.redirect('/')
    }
}