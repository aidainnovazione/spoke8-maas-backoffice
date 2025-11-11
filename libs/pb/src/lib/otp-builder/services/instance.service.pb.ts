/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as PbBuild from 'base/otp-builder/dtos/build.pb';
import * as PbInstance from 'base/otp-builder/dtos/instance.pb';
import * as fm from '../../fetch.pb';
import * as GoogleProtobufEmpty from '../../google/protobuf/empty.pb';
export type InstanceRequest = {
  name?: string;
  build?: PbBuild.Build;
};

export type GetInstanceRequest = {
  id?: number;
};

export type UpdateInstanceRequest = {
  id?: number;
  instance?: PbInstance.Instance;
};

export type DeleteInstanceRequest = {
  id?: number;
};

export type InstanceResponse = {
  instance?: PbInstance.Instance;
  message?: string;
};

export type ListInstancesResponse = {
  instances?: PbInstance.Instance[];
  message?: string;
};

export type DeleteinstanceResponse = {
  message?: string;
};

export class InstanceService {
  static CreateInstance(
    req: InstanceRequest,
    initReq?: fm.InitReq
  ): Promise<InstanceResponse> {
    return fm.fetchReq<InstanceRequest, InstanceResponse>(`/api/v1/instance`, {
      ...initReq,
      method: 'POST',
      body: JSON.stringify(req, fm.replacer),
    });
  }
  static StartInstance(
    req: GetInstanceRequest,
    initReq?: fm.InitReq
  ): Promise<InstanceResponse> {
    return fm.fetchReq<GetInstanceRequest, InstanceResponse>(
      `/api/v1/instance/${req['id']}/start`,
      { ...initReq, method: 'POST', body: JSON.stringify(req, fm.replacer) }
    );
  }
  static StopInstance(
    req: GetInstanceRequest,
    initReq?: fm.InitReq
  ): Promise<InstanceResponse> {
    return fm.fetchReq<GetInstanceRequest, InstanceResponse>(
      `/api/v1/instance/${req['id']}/stop`,
      { ...initReq, method: 'POST', body: JSON.stringify(req, fm.replacer) }
    );
  }
  static GetInstance(
    req: GetInstanceRequest,
    initReq?: fm.InitReq
  ): Promise<InstanceResponse> {
    return fm.fetchReq<GetInstanceRequest, InstanceResponse>(
      `/api/v1/instance/${req['id']}?${fm.renderURLSearchParams(req, ['id'])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static ListInstances(
    req: GoogleProtobufEmpty.Empty,
    initReq?: fm.InitReq
  ): Promise<ListInstancesResponse> {
    return fm.fetchReq<GoogleProtobufEmpty.Empty, ListInstancesResponse>(
      `/api/v1/instances?${fm.renderURLSearchParams(req, [])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static UpdateInstance(
    req: UpdateInstanceRequest,
    initReq?: fm.InitReq
  ): Promise<InstanceResponse> {
    return fm.fetchReq<UpdateInstanceRequest, InstanceResponse>(
      `/api/v1/instance/${req['id']}`,
      { ...initReq, method: 'PUT', body: JSON.stringify(req, fm.replacer) }
    );
  }
  static DeleteInstance(
    req: DeleteInstanceRequest,
    initReq?: fm.InitReq
  ): Promise<DeleteinstanceResponse> {
    return fm.fetchReq<DeleteInstanceRequest, DeleteinstanceResponse>(
      `/api/v1/instance/${req['id']}`,
      { ...initReq, method: 'DELETE' }
    );
  }
}
