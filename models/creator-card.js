const { ModelSchema, SchemaTypes, DatabaseModel } = require('@app-core/mongoose');

const modelName = 'creator-cards';

const schemaConfig = {
  _id: { type: SchemaTypes.ULID, required: true },
  title: { type: SchemaTypes.String, required: true },
  description: { type: SchemaTypes.String, default: null },
  slug: { type: SchemaTypes.String, required: true, unique: true, index: true },
  creator_reference: { type: SchemaTypes.String, required: true },
  links: [
    {
      _id: false,
      title: { type: SchemaTypes.String, required: true },
      url: { type: SchemaTypes.String, required: true },
    },
  ],
  service_rates: {
    type: {
      currency: { type: SchemaTypes.String },
      rates: [
        {
          _id: false,
          name: { type: SchemaTypes.String },
          description: { type: SchemaTypes.String },
          amount: { type: SchemaTypes.Number },
        },
      ],
    },
    default: null,
  },
  status: { type: SchemaTypes.String, required: true },
  access_type: { type: SchemaTypes.String, required: true, default: 'public' },
  access_code: { type: SchemaTypes.String, default: null },
  created: { type: SchemaTypes.Number, required: true },
  updated: { type: SchemaTypes.Number, required: true },
  deleted: { type: SchemaTypes.Number, default: null },
};

const modelSchema = new ModelSchema(schemaConfig, { collection: modelName });

module.exports = DatabaseModel.model(modelName, modelSchema);
