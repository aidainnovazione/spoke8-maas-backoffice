.PHONY: proto build ui be release publish

VERSION=$(shell git describe --tags --abbrev=0 2>/dev/null || echo 0.0.0)

GOFLAGS=-ldflags "-X github.com/edgexfoundry/edgex-ui-go.Version=$(VERSION)"
GO=CGO_ENABLED=0 GO111MODULE=on go

PROTO_DIR=proto
PROTOC_OUT_DIR=./libs/pb/src/lib
PROTO_FILES=$(shell find $(PROTO_DIR) -name "*.proto" -not -path "*/google/*")

proto:
	@protoc \
		-I $(PROTO_DIR) \
		--grpc-gateway-ts_out=ts_import_roots=$(PROTO_DIR),use_proto_names=true,ts_import_root_aliases=base:$(PROTOC_OUT_DIR) \
		$(PROTO_FILES)

ui:
	@echo "Building backoffice ui"
	npm install && npx nx run backoffice-fe:build --configuration=production

be:
	@echo "Building backoffice-be"
	cd apps/backoffice-be/cmd && $(GO) build $(GOFLAGS) -o backoffice-be .

build: ui be

release:
	goreleaser release --snapshot --clean

publish:
	goreleaser --skip=validate --skip=announce --clean
