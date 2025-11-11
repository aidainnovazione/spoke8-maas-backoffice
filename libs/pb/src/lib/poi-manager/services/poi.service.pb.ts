/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as PoiFile from 'base/poi-manager/dtos/file.pb';
import * as PoiPoi from 'base/poi-manager/dtos/poi.pb';
import * as fm from '../../fetch.pb';
import * as GoogleProtobufEmpty from '../../google/protobuf/empty.pb';
import * as GoogleProtobufWrappers from '../../google/protobuf/wrappers.pb';
export type CreatePoiRequest = {
  name?: string;
  description?: GoogleProtobufWrappers.StringValue;
  latitude?: number;
  longitude?: number;
};

export type CreatePoisRequest = {
  pois?: CreatePoiRequest[];
};

export type GetPoiRequest = {
  id?: number;
};

export type ListPoisRequest = {
  limit?: number;
  offset?: number;
};

export type UpdatePoiRequest = {
  id?: number;
  name?: string;
  description?: GoogleProtobufWrappers.StringValue;
  latitude?: number;
  longitude?: number;
};

export type DeletePoiRequest = {
  id?: number;
};

export type ListPoisGeoJSONByBBoxRequest = {
  min_lat?: number;
  max_lat?: number;
  min_lon?: number;
  max_lon?: number;
};

export type PoiResponse = {
  poi?: PoiPoi.Poi;
};

export type ListPoisResponse = {
  pois?: PoiPoi.Poi[];
};

export type ListPoisGeoJSONByBBoxResponse = {
  geojson?: Uint8Array;
};

export type PoiUploadFileRequest = {
  file?: PoiFile.File;
};

export type PoiUploadFileResponse = {
  filename?: string;
  message?: string;
};

export class PoiService {
  static CreatePoi(
    req: CreatePoiRequest,
    initReq?: fm.InitReq
  ): Promise<PoiResponse> {
    return fm.fetchReq<CreatePoiRequest, PoiResponse>(`/api/v1/pois`, {
      ...initReq,
      method: 'POST',
      body: JSON.stringify(req, fm.replacer),
    });
  }
  static CreatePois(
    req: CreatePoisRequest,
    initReq?: fm.InitReq
  ): Promise<ListPoisResponse> {
    return fm.fetchReq<CreatePoisRequest, ListPoisResponse>(
      `/api/v1/pois/batch`,
      { ...initReq, method: 'POST', body: JSON.stringify(req, fm.replacer) }
    );
  }
  static GetPoi(
    req: GetPoiRequest,
    initReq?: fm.InitReq
  ): Promise<PoiResponse> {
    return fm.fetchReq<GetPoiRequest, PoiResponse>(
      `/api/v1/pois/${req['id']}?${fm.renderURLSearchParams(req, ['id'])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static ListPois(
    req: ListPoisRequest,
    initReq?: fm.InitReq
  ): Promise<ListPoisResponse> {
    return fm.fetchReq<ListPoisRequest, ListPoisResponse>(
      `/api/v1/pois?${fm.renderURLSearchParams(req, [])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static UpdatePoi(
    req: UpdatePoiRequest,
    initReq?: fm.InitReq
  ): Promise<PoiResponse> {
    return fm.fetchReq<UpdatePoiRequest, PoiResponse>(
      `/api/v1/pois/${req['id']}`,
      { ...initReq, method: 'PUT', body: JSON.stringify(req, fm.replacer) }
    );
  }
  static DeletePoi(
    req: DeletePoiRequest,
    initReq?: fm.InitReq
  ): Promise<GoogleProtobufEmpty.Empty> {
    return fm.fetchReq<DeletePoiRequest, GoogleProtobufEmpty.Empty>(
      `/api/v1/pois/${req['id']}`,
      { ...initReq, method: 'DELETE' }
    );
  }
  static ListPoisGeoJSONByBBox(
    req: ListPoisGeoJSONByBBoxRequest,
    initReq?: fm.InitReq
  ): Promise<ListPoisGeoJSONByBBoxResponse> {
    return fm.fetchReq<
      ListPoisGeoJSONByBBoxRequest,
      ListPoisGeoJSONByBBoxResponse
    >(`/api/v1/pois/geojson?${fm.renderURLSearchParams(req, [])}`, {
      ...initReq,
      method: 'GET',
    });
  }
  static UploadFile(
    req: PoiUploadFileRequest,
    initReq?: fm.InitReq
  ): Promise<PoiUploadFileResponse> {
    return fm.fetchReq<PoiUploadFileRequest, PoiUploadFileResponse>(
      `/api/v1/pois/upload`,
      { ...initReq, method: 'POST', body: JSON.stringify(req, fm.replacer) }
    );
  }
}
