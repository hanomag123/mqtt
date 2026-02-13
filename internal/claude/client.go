package claude

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
)

type Client struct {
	apiKey  string
	apiURL  string
	httpCli *http.Client
}

func NewClient() *Client {
	return &Client{
		apiKey:  os.Getenv("CLAUDE_API_KEY"),
		apiURL:  os.Getenv("CLAUDE_API_URL"),
		httpCli: &http.Client{},
	}
}

func (c *Client) Complete(prompt string) (string, error) {
	// Fallback mode when API key is not configured
	if c.apiKey == "" {
		return c.mockComplete(prompt)
	}

	reqBody := map[string]interface{}{
		"prompt":                 prompt,
		"max_tokens_to_sample":   200,
		"model":                  "claude-2",
	}

	jsonData, err := json.Marshal(reqBody)
	if err != nil {
		return "", err
	}

	req, err := http.NewRequest("POST", c.apiURL, bytes.NewBuffer(jsonData))
	if err != nil {
		return "", err
	}

	req.Header.Set("x-api-key", c.apiKey)
	req.Header.Set("Content-Type", "application/json")

	resp, err := c.httpCli.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return "", err
	}

	var result map[string]interface{}
	err = json.Unmarshal(body, &result)
	if err != nil {
		return "", err
	}

	completion, ok := result["completion"].(string)
	if !ok {
		return "", fmt.Errorf("invalid response format")
	}

	return completion, nil
}

// mockComplete returns mock responses for testing without API key
func (c *Client) mockComplete(prompt string) (string, error) {
	mockResponses := map[string]string{
		"turn on tv":     "Turning on the TV for you.",
		"turn off tv":    "Turning off the TV.",
		"increase volume": "Volume increased by 10%.",
		"decrease volume": "Volume decreased by 10%.",
		"next channel":   "Switching to the next channel.",
		"previous channel": "Switching to the previous channel.",
		"mute":           "TV muted.",
		"unmute":         "TV unmuted.",
		"default":        fmt.Sprintf("Mock response for: %s", prompt),
	}

	// Check for matching responses
	for key, response := range mockResponses {
		if key != "default" && key == prompt {
			return response, nil
		}
	}

	return mockResponses["default"], nil
}