/* eslint-disable */
// @ts-nocheck
/*
 * This file is a generated Typescript file for GRPC Gateway, DO NOT MODIFY
 */

import * as PbBuild from 'base/otp-builder/dtos/build.pb';
import * as GoogleProtobufTimestamp from '../../google/protobuf/timestamp.pb';
export type Instance = {
  id?: number;
  name?: string;
  build?: PbBuild.Build;
  status?: PbBuild.Status;
  error?: string;
  created_at?: GoogleProtobufTimestamp.Timestamp;
  updated_at?: GoogleProtobufTimestamp.Timestamp;
  user?: string;
  tenant?: string;
};
