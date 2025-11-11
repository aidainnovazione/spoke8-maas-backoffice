package casdoor

import (
	"github.com/casdoor/casdoor-go-sdk/casdoorsdk"
)

type CasdoorConfig struct {
	CasdoorEndpoint string
	ClientID        string
	ClientSecret    string
	CasdoorOrgName  string
	JwtSecret       string
	PublicKey       string
}

func InitCasdoor(config CasdoorConfig) {
	casdoorsdk.InitConfig(config.CasdoorEndpoint, config.ClientID, config.ClientSecret, "", config.CasdoorOrgName, config.PublicKey)
}

// func getKey(token *jwt.Token) (interface{}, error) {

// 	// For a demonstration purpose, Google Sign-in is used.
// 	// https://developers.google.com/identity/sign-in/web/backend-auth
// 	//
// 	// This user-defined KeyFunc verifies tokens issued by Google Sign-In.
// 	//
// 	// Note: In this example, it downloads the keyset every time the restricted route is accessed.
// 	keySet, err := jwk.Fetch(context.Background(), "https://identity.dev.aida-labs.it/.well-known/jwks")
// 	if err != nil {
// 		return nil, err
// 	}

// 	keyID, ok := token.Header["kid"].(string)
// 	if !ok {
// 		return nil, errors.New("expecting JWT header to have a key ID in the kid field")
// 	}

// 	key, found := keySet.LookupKeyID(keyID)

// 	if !found {
// 		return nil, fmt.Errorf("unable to find key %q", keyID)
// 	}

// 	var pubkey interface{}
// 	if err := key.Raw(&pubkey); err != nil {
// 		return nil, fmt.Errorf("Unable to get the public key. Error: %s", err.Error())
// 	}

// 	return pubkey, nil
// }

// func CasdoorJWTMiddleware(config CasdoorConfig) echo.MiddlewareFunc {
// 	// Get Casdoor public key
// 	publicKey, err := casdoorsdk.ParseJwtToken(config.PublicKey)
// 	if err != nil {
// 		log.Fatalf("Failed to get Casdoor public key: %v", err)
// 	}

// 	keyFunc := func(token *jwt.Token) (interface{}, error) {
// 		// Ensure the signing method is correct
// 		if _, ok := token.Method.(*jwt.SigningMethodRSA); !ok {
// 			return nil, echo.NewHTTPError(http.StatusUnauthorized, "unexpected signing method")
// 		}
// 		// Parse the public key
// 		return jwt.ParseRSAPublicKeyFromPEM([]byte(publicKey))
// 	}

// 	// JWT middleware configuration
// 	return middleware.JWTWithConfig(middleware.JWTConfig{
// 		SigningKey:    []byte(publicKey),
// 		SigningMethod: "RS256",
// 		KeyFunc:       keyFunc,
// 		Claims:        &jwt.RegisteredClaims{},
// 		Skipper: func(c echo.Context) bool {
// 			// Skip middleware for public routes (e.g., health checks)
// 			if strings.HasPrefix(c.Path(), "/public") {
// 				return true
// 			}
// 			return false
// 		},
// 		ErrorHandlerWithContext: func(err error, c echo.Context) error {
// 			return echo.NewHTTPError(http.StatusUnauthorized, "invalid or missing token")
// 		},
// 	})
// }
