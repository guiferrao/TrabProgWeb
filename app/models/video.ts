import { DateTime } from 'luxon'
import { BaseModel, column, belongsTo, scope } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import User from '#models/user'

export default class Video extends BaseModel {
  static viewableBy = scope((query, viewer?: Pick<User, 'id' | 'role'>) => {
    if (viewer?.role === 'admin') return

    query.where((visible) => {
      visible.whereIn('visibility', ['public', 'unlisted'])
      if (viewer) visible.orWhere('userId', viewer.id)
    })
  })

  @column({ isPrimary: true })
  declare id: number

  @column()
  declare userId: number

  @column()
  declare title: string

  @column()
  declare description: string

  @column()
  declare category: string

  @column()
  declare videoUrl: string

  @column()
  declare visibility: 'public' | 'unlisted' | 'private'

  @column()
  declare views: number

  @column()
  declare likes: number

  @column.dateTime({ autoCreate: true })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true })
  declare updatedAt: DateTime

  @belongsTo(() => User)
  declare user: BelongsTo<typeof User>
}
