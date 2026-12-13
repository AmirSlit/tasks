import {
  DeleteResult,
  FlattenMaps,
  MongooseUpdateQueryOptions,
  QueryOptions,
  Types,
  UpdateQuery,
  UpdateWriteOpResult,
} from "mongoose";
import { ProjectionType } from "mongoose";
import {
  AnyKeys,
  CreateOptions,
  HydratedDocument,
  Model,
  QueryFilter,
} from "mongoose";
import { Id } from "../../common/types/system.type";

export abstract class DbRepository<T> {
  constructor(protected model: Model<T>) {}

  async create({ docs }: { docs: AnyKeys<T> }): Promise<HydratedDocument<T>>;
  async create({
    docs,
    options,
  }: {
    docs: AnyKeys<T>[];
    options?: CreateOptions;
  }): Promise<HydratedDocument<T>[]>;

  async create({
    docs,
    options,
  }: {
    docs: AnyKeys<T>[] | AnyKeys<T>;
    options?: CreateOptions;
  }): Promise<HydratedDocument<T>[] | HydratedDocument<T>> {
    return await this.model.create(docs as any, options);
  }

  async createOne({
    doc,
    options,
  }: {
    doc: AnyKeys<T>;
    options?: CreateOptions;
  }): Promise<HydratedDocument<T>> {
    const [result] = await this.model.create([doc] as any, options);
    return result!;
  }

  async findOne({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T> | null | undefined;
    options?: (QueryOptions<T> & { lean?: false }) | null | undefined;
  }): Promise<null | HydratedDocument<T>>;

  async findOne({
    filter,
    projection,
    options,
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T> | null | undefined;
    options: (QueryOptions<T> & { lean: true }) | null | undefined;
  }): Promise<null | FlattenMaps<T>>;

  async findOne({
    filter = {},
    projection,
    options,
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T> | null | undefined;
    options?: QueryOptions<T> | null | undefined;
  }): Promise<HydratedDocument<T> | null | FlattenMaps<T>> {
    const query = this.model.findOne(filter, projection, options);
    if (options?.populate) {
      query.populate(options.populate as string);
    }

    if (options?.lean) {
      query.lean();
    }
    const result = await query.exec();
    return result;
  }

  async findById({
    id,
    projection,
    options,
  }: {
    id: Id;
    projection?: ProjectionType<T> | null | undefined;
    options?: (QueryOptions<T> & { lean?: false }) | null | undefined;
  }): Promise<null | HydratedDocument<T>>;

  async findById({
    id,
    projection,
    options,
  }: {
    id: Id;
    projection?: ProjectionType<T> | null | undefined;
    options: (QueryOptions<T> & { lean: true }) | null | undefined;
  }): Promise<null | FlattenMaps<T>>;

  async findById({
    id,
    projection,
    options,
  }: {
    id: Id;
    projection?: ProjectionType<T> | null | undefined;
    options?: QueryOptions<T> | null | undefined;
  }): Promise<HydratedDocument<T> | null | FlattenMaps<T>> {
    const query = this.model.findById(id, projection, options);
    if (options?.populate) {
      query.populate(options.populate as string);
    }

    if (options?.lean) {
      query.lean();
    }
    const result = await query.exec();
    return result;
  }
  async findAndCountAllDoc({
    filter,
    projection,
    options,
    pagination,
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T> | null | undefined;
    options: QueryOptions<T> & { lean: true };
    pagination?: { limit: number; page: number };
  }): Promise<{
    docs: null | FlattenMaps<T>[];
    count: number;
  }>;

  async findAndCountAllDoc({
    filter,
    projection,
    options,
    pagination,
  }: {
    filter: QueryFilter<T>;
    projection?: ProjectionType<T> | null | undefined;
    options: QueryOptions<T> & { lean?: false };
    pagination?: { limit: number; page: number };
  }): Promise<{
    docs: HydratedDocument<T>[];
    count: number;
  }>;

  async findAndCountAllDoc({
    filter = {},
    projection,
    options,
    pagination = { limit: 5, page: 1 },
  }: {
    filter?: QueryFilter<T>;
    projection?: ProjectionType<T> | null | undefined;
    options?: QueryOptions<T>;
    pagination?: { limit: number; page: number };
  }): Promise<{
    docs: HydratedDocument<T>[] | null | FlattenMaps<T>[];
    count: number;
  }> {
    const query = this.model.find(filter, projection, options);
    if (options?.populate) {
      query.populate(options.populate as string);
    }

    if (options?.lean) {
      query.lean();
    }
    if (pagination) {
      const { limit = 5, page = 1 } = pagination;

      const skip = (page - 1) * limit;
      query.skip(skip);
      query.limit(limit);
    }
    return {
      docs: await query.exec(),
      count: await this.model.countDocuments(filter),
    };
  }

  async updateOne({
    filter,
    update,
    options,
  }: {
    filter: QueryFilter<T>;
    update: UpdateQuery<T>;
    options?: MongooseUpdateQueryOptions;
  }): Promise<UpdateWriteOpResult> {
    return this.model.updateOne(filter, update, options);
  }

  async deleteOne({
    filter,
  }: {
    filter: QueryFilter<T>;
  }): Promise<DeleteResult> {
    return this.model.deleteOne(filter);
  }
}
