import { defineField, defineType } from 'sanity';

export const heroBlock = defineType({
  name: 'heroBlock',
  title: 'Hero Block',
  type: 'object',
  fields: [
    defineField({
      name: 'badge',
      title: 'Top Badge Text',
      type: 'string',
    }),
    defineField({
      name: 'heading',
      title: 'Main Heading',
      type: 'text',
      validation: (Rule) => Rule.required().max(100).warning('Heading should not exceed 100 characters.'),
    }),
    defineField({
      name: 'subheading',
      title: 'Subheading',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'CTAText',
      title: 'CTA Text',
      type: 'string',
    }),
    defineField({
      name: 'CTALink',
      title: 'Button Link',
      type: 'string',
    }),
    defineField({
      name: 'image',
      title: 'Hero Image',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
  ],
});