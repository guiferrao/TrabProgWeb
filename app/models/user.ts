import { UserSchema } from '#database/schema'
import hash from '@adonisjs/core/services/hash'
import { compose } from '@adonisjs/core/helpers'
import { withAuthFinder } from '@adonisjs/auth/mixins/lucid'
import { column, hasMany } from '@adonisjs/lucid/orm'
import Video from '#models/video'
import type { HasMany } from '@adonisjs/lucid/types/relations'

export default class User extends compose(UserSchema, withAuthFinder(hash)) {
  get initials() {
    const [first, last] = this.fullName ? this.fullName.split(' ') : this.email.split('@')
    if (first && last) {
      return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase()
    }
    return `${first.slice(0, 2)}`.toUpperCase()
  }

  @hasMany(() => Video)
  declare videos: HasMany<typeof Video>

  @column()
  declare username: string | null

  @column()
  declare avatarUrl: string | null

  @column()
  declare bio: string | null

  @column()
  declare role: 'admin' | 'provider' | 'user'

  @column()
  declare status: 'active' | 'suspended'

  @column()
  declare isProvider: boolean

  @column()
  declare serviceTitle: string | null
}
