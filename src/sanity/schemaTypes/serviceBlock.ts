import { defineField, defineType } from 'sanity';

export const servicesBlock = defineType({
  name: 'servicesBlock',
  title: 'Services Grid',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      title: 'Section Title',
      type: 'string',
    }),
    defineField({
      name: 'subtitle',
      title: 'section Sub Title',
      type: 'string',
    }),
    defineField({
      name: 'services',
      title: 'Services',
      type: 'array',
      of: [
        defineField({
          name: 'service',
          title: 'Service',
          type: 'object',
          fields: [
            defineField({
              name: 'name',
              title: 'Service Name',
              type: 'string',
            }),
            defineField({
              name: 'description',
              title: 'Service Description',
              type: 'text',
              rows: 3,
            }),
            defineField({
              name: 'pricetag',
              title: 'Starting Price',
              type: 'string',
            }),
          ],
        }),
      ],
    }),
  ],
});