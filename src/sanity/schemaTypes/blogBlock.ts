import { defineField, defineType } from 'sanity'

export const blogBlock = defineType({
  name: 'blogBlock',
  title: 'Latest Blog Posts Section',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Section Heading (e.g., Latest Insights)',
      type: 'string',
      initialValue: 'Latest Insights',
    }),
    defineField({
      name: 'subtitle',
      title: 'Section Subtitle',
      type: 'string',
    }),
    defineField({
      name: 'postsLimit',
      title: 'How many posts to show? (e.g., 3)',
      type: 'number',
      initialValue: 3,
      validation: (Rule) => Rule.min(1).max(6),
    }),
  ],
})
