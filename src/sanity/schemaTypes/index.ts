import { type SchemaTypeDefinition } from 'sanity'
import { heroBlock } from './heroBlock'
import { servicesBlock } from './serviceBlock'
import { page } from './page'
import { siteSettings } from './siteSettings'
import { post } from './post'
import { blogBlock } from './blogBlock'

export const schema: { types: SchemaTypeDefinition[] } = {
  types: [page, heroBlock, servicesBlock, siteSettings, post, blogBlock],
}
