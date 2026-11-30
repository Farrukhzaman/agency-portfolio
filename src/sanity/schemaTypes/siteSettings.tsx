import { defineField, defineType } from 'sanity'

export const siteSettings = defineType({
  name: 'siteSettings',
  title: 'Site Settings (Header & Footer)',
  type: 'document',
  fields: [
    defineField({
      name: 'brandName',
      title: 'Agency / Brand Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'navLinks',
      title: 'Header Menu Links',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', title: 'Link Label (e.g., Services)', type: 'string' },
            { name: 'href', title: 'URL Path (e.g., /services)', type: 'string' },
          ],
        },
      ],
    }),
    defineField({
      name: 'ctaButtonText',
      title: 'Header CTA Button Text',
      type: 'string',
    }),
    defineField({
      name: 'ctaButtonLink',
      title: 'Header CTA Button Link',
      type: 'string',
    }),
    defineField({
      name: 'footerText',
      title: 'Footer Copyright Text',
      type: 'string',
    }),
  ],
})
