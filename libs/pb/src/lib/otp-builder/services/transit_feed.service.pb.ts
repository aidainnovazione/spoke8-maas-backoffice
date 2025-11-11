/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as PbTransit_feed from 'base/otp-builder/dtos/transit_feed.pb';
import * as PoiFile from 'base/poi-manager/dtos/file.pb';
import * as fm from '../../fetch.pb';
import * as GoogleProtobufEmpty from '../../google/protobuf/empty.pb';
export type CreateTransitFeedRequest = {
  transitFeed?: PbTransit_feed.TransitFeed;
};

export type CreateTransitFeedResponse = {
  message?: string;
  code?: number;
};

export type TransitFeedResponse = {
  message?: string;
  code?: number;
  transitFeed?: PbTransit_feed.TransitFeed;
};

export type CreateMultiTransitFeedRequest = {
  transitFeeds?: PbTransit_feed.TransitFeed[];
};

export type CreateMultiTransitFeedResponse = {
  message?: string;
  code?: number;
};

export type GetTransitFeedByIdRequest = {
  id?: number;
};

export type ListTransitFeedRequest = {
  id?: number;
};

export type ListTransitFeedResponse = {
  message?: string;
  code?: number;
  transitFeeds?: PbTransit_feed.TransitFeed[];
};

export type UpdateTransitFeedRequest = {
  id?: number;
  transitFeed?: PbTransit_feed.TransitFeed;
};

export type UpdateTransitFeedResponse = {
  message?: string;
  code?: number;
};

export type DeleteTransitFeedRequest = {
  id?: number;
};

export type TransitFeedFileRequest = {
  file?: PoiFile.File;
  feed_id?: string;
  type?: string;
  region?: string;
};

export type TransitFeedFileResponse = {
  filename?: string;
  message?: string;
};

export class TransitFeedService {
  static CreateTransitFeed(
    req: CreateTransitFeedRequest,
    initReq?: fm.InitReq
  ): Promise<CreateTransitFeedResponse> {
    return fm.fetchReq<CreateTransitFeedRequest, CreateTransitFeedResponse>(
      `/api/v1/transit_feed`,
      { ...initReq, method: 'POST', body: JSON.stringify(req, fm.replacer) }
    );
  }
  static CreateMultiTransitFeed(
    req: CreateMultiTransitFeedRequest,
    initReq?: fm.InitReq
  ): Promise<CreateMultiTransitFeedResponse> {
    return fm.fetchReq<
      CreateMultiTransitFeedRequest,
      CreateMultiTransitFeedResponse
    >(`/api/v1/transit_feeds`, {
      ...initReq,
      method: 'POST',
      body: JSON.stringify(req, fm.replacer),
    });
  }
  static GetTransitFeedById(
    req: GetTransitFeedByIdRequest,
    initReq?: fm.InitReq
  ): Promise<TransitFeedResponse> {
    return fm.fetchReq<GetTransitFeedByIdRequest, TransitFeedResponse>(
      `/api/v1/transit_feed/${req['id']}?${fm.renderURLSearchParams(req, [
        'id',
      ])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static ListTransitFeed(
    req: ListTransitFeedRequest,
    initReq?: fm.InitReq
  ): Promise<ListTransitFeedResponse> {
    return fm.fetchReq<ListTransitFeedRequest, ListTransitFeedResponse>(
      `/api/v1/transit_feed?${fm.renderURLSearchParams(req, [])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static UpdateTransitFeed(
    req: UpdateTransitFeedRequest,
    initReq?: fm.InitReq
  ): Promise<UpdateTransitFeedResponse> {
    return fm.fetchReq<UpdateTransitFeedRequest, UpdateTransitFeedResponse>(
      `/api/v1/transit_feed/${req['id']}`,
      { ...initReq, method: 'PUT', body: JSON.stringify(req, fm.replacer) }
    );
  }
  static DeleteTransitFeed(
    req: DeleteTransitFeedRequest,
    initReq?: fm.InitReq
  ): Promise<GoogleProtobufEmpty.Empty> {
    return fm.fetchReq<DeleteTransitFeedRequest, GoogleProtobufEmpty.Empty>(
      `/api/v1/transit_feed/${req['id']}`,
      { ...initReq, method: 'DELETE' }
    );
  }
  static UploadFile(
    req: TransitFeedFileRequest,
    initReq?: fm.InitReq
  ): Promise<TransitFeedFileResponse> {
    return fm.fetchReq<TransitFeedFileRequest, TransitFeedFileResponse>(
      `/api/v1/transit_feed/upload`,
      { ...initReq, method: 'POST', body: JSON.stringify(req, fm.replacer) }
    );
  }
}
