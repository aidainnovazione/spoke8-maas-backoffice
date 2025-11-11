/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as PbBuild from 'base/otp-builder/dtos/build.pb';
import * as fm from '../../fetch.pb';
import * as GoogleProtobufEmpty from '../../google/protobuf/empty.pb';
export type BuildRequest = {
  id?: number;
};

export type BuildResponse = {
  build?: PbBuild.Build;
  message?: string;
};

export type ListBuildsResponse = {
  builds?: PbBuild.Build[];
  message?: string;
};

export type UpdateBuildRequest = {
  id?: number;
  build?: PbBuild.Build;
};

export type DeleteBuildRequest = {
  id?: number;
};

export type DeleteBuildResponse = {
  message?: string;
};

export type StartBuildRequest = {
  id?: number;
};

export type StopBuildRequest = {
  id?: number;
};

export class OTPBuilderService {
  static CreateBuild(
    req: PbBuild.BuildConfig,
    initReq?: fm.InitReq
  ): Promise<BuildResponse> {
    return fm.fetchReq<PbBuild.BuildConfig, BuildResponse>(`/api/v1/build`, {
      ...initReq,
      method: 'POST',
      body: JSON.stringify(req, fm.replacer),
    });
  }
  static StartBuild(
    req: StartBuildRequest,
    initReq?: fm.InitReq
  ): Promise<BuildResponse> {
    return fm.fetchReq<StartBuildRequest, BuildResponse>(
      `/api/v1/build/${req['id']}/start`,
      { ...initReq, method: 'POST', body: JSON.stringify(req, fm.replacer) }
    );
  }
  static StopBuild(
    req: StopBuildRequest,
    initReq?: fm.InitReq
  ): Promise<BuildResponse> {
    return fm.fetchReq<StopBuildRequest, BuildResponse>(
      `/api/v1/build/${req['id']}/stop`,
      { ...initReq, method: 'POST', body: JSON.stringify(req, fm.replacer) }
    );
  }
  static GetBuild(
    req: BuildRequest,
    initReq?: fm.InitReq
  ): Promise<BuildResponse> {
    return fm.fetchReq<BuildRequest, BuildResponse>(
      `/api/v1/build/${req['id']}?${fm.renderURLSearchParams(req, ['id'])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static ListBuilds(
    req: GoogleProtobufEmpty.Empty,
    initReq?: fm.InitReq
  ): Promise<ListBuildsResponse> {
    return fm.fetchReq<GoogleProtobufEmpty.Empty, ListBuildsResponse>(
      `/api/v1/builds?${fm.renderURLSearchParams(req, [])}`,
      { ...initReq, method: 'GET' }
    );
  }
  static UpdateBuild(
    req: UpdateBuildRequest,
    initReq?: fm.InitReq
  ): Promise<BuildResponse> {
    return fm.fetchReq<UpdateBuildRequest, BuildResponse>(
      `/api/v1/build/${req['id']}`,
      { ...initReq, method: 'PUT', body: JSON.stringify(req, fm.replacer) }
    );
  }
  static DeleteBuild(
    req: DeleteBuildRequest,
    initReq?: fm.InitReq
  ): Promise<DeleteBuildResponse> {
    return fm.fetchReq<DeleteBuildRequest, DeleteBuildResponse>(
      `/api/v1/build/${req['id']}`,
      { ...initReq, method: 'DELETE' }
    );
  }
}
