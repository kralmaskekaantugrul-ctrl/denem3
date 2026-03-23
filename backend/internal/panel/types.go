package panel

type LocalizedText map[string]string

type UserProfileResponse struct {
	Company string `json:"company"`
	Country string `json:"country"`
	City    string `json:"city"`
	Address string `json:"address"`
	Notes   string `json:"notes"`
}

type UserResponse struct {
	ID                string              `json:"id"`
	FullName          string              `json:"fullName"`
	Username          string              `json:"username"`
	Email             string              `json:"email"`
	Phone             string              `json:"phone"`
	GoogleEmail       string              `json:"googleEmail"`
	Role              string              `json:"role"`
	PrimaryAuthMethod string              `json:"primaryAuthMethod"`
	CreatedAt         string              `json:"createdAt"`
	Profile           UserProfileResponse `json:"profile"`
}

type SiteSettingsResponse struct {
	HeroImageFile    string `json:"heroImageFile"`
	HeroImageSrc     string `json:"heroImageSrc"`
	IntroImageFile   string `json:"introImageFile"`
	IntroImageSrc    string `json:"introImageSrc"`
	SupportEmail     string `json:"supportEmail"`
	SupportPhone     string `json:"supportPhone"`
	InstagramURL     string `json:"instagramUrl"`
	ShowroomLocation string `json:"showroomLocation"`
}

type TicketAttachmentResponse struct {
	ID        string `json:"id"`
	Name      string `json:"name"`
	Type      string `json:"type"`
	Src       string `json:"src"`
	SizeLabel string `json:"sizeLabel"`
}

type TicketMessageResponse struct {
	ID         string                     `json:"id"`
	AuthorID   string                     `json:"authorId"`
	AuthorName string                     `json:"authorName"`
	AuthorRole string                     `json:"authorRole"`
	Message    string                     `json:"message"`
	CreatedAt  string                     `json:"createdAt"`
	Attachments []TicketAttachmentResponse `json:"attachments"`
}

type TicketResponse struct {
	ID          string                  `json:"id"`
	UserID      string                  `json:"userId"`
	Subject     string                  `json:"subject"`
	Status      string                  `json:"status"`
	CreatedAt   string                  `json:"createdAt"`
	UpdatedAt   string                  `json:"updatedAt"`
	ProductID   string                  `json:"productId,omitempty"`
	ProductName string                  `json:"productName,omitempty"`
	LastMessage string                  `json:"lastMessage"`
	Messages    []TicketMessageResponse `json:"messages"`
}

type EditableContentResponse struct {
	HeroTitle            LocalizedText `json:"heroTitle"`
	HeroDescription      LocalizedText `json:"heroDescription"`
	AboutTitle           LocalizedText `json:"aboutTitle"`
	AboutDescription     LocalizedText `json:"aboutDescription"`
	ProductionTitle      LocalizedText `json:"productionTitle"`
	ProductionDescription LocalizedText `json:"productionDescription"`
	SocialTitle          LocalizedText `json:"socialTitle"`
	SocialDescription    LocalizedText `json:"socialDescription"`
	ContactTitle         LocalizedText `json:"contactTitle"`
	ContactDescription   LocalizedText `json:"contactDescription"`
}

type BootstrapResponse struct {
	CurrentUser     *UserResponse            `json:"currentUser,omitempty"`
	Users           []UserResponse           `json:"users,omitempty"`
	Tickets         []TicketResponse         `json:"tickets,omitempty"`
	SiteSettings    SiteSettingsResponse     `json:"siteSettings"`
	EditableContent EditableContentResponse  `json:"editableContent"`
	GoogleEnabled   bool                     `json:"googleEnabled"`
}

type Actor struct {
	UserResponse
}

type CreateTicketRequest struct {
	Subject     string `json:"subject"`
	Message     string `json:"message"`
	ProductID   string `json:"productId"`
	ProductName string `json:"productName"`
	Attachments []struct {
		Name      string `json:"name"`
		Type      string `json:"type"`
		Src       string `json:"src"`
		SizeLabel string `json:"sizeLabel"`
	} `json:"attachments"`
}

type ReplyTicketRequest struct {
	Message     string `json:"message"`
	Status      string `json:"status"`
	Attachments []struct {
		Name      string `json:"name"`
		Type      string `json:"type"`
		Src       string `json:"src"`
		SizeLabel string `json:"sizeLabel"`
	} `json:"attachments"`
}

type SiteSettingsRequest struct {
	HeroImageFile    string `json:"heroImageFile"`
	HeroImageSrc     string `json:"heroImageSrc"`
	IntroImageFile   string `json:"introImageFile"`
	IntroImageSrc    string `json:"introImageSrc"`
	SupportEmail     string `json:"supportEmail"`
	SupportPhone     string `json:"supportPhone"`
	InstagramURL     string `json:"instagramUrl"`
	ShowroomLocation string `json:"showroomLocation"`
}

type SaveContentRequest struct {
	Locale string `json:"locale"`
	Value  string `json:"value"`
}

type SyncUserRequest struct {
	ID                string              `json:"id"`
	FullName          string              `json:"fullName"`
	Username          string              `json:"username"`
	Email             string              `json:"email"`
	Phone             string              `json:"phone"`
	GoogleEmail       string              `json:"googleEmail"`
	PrimaryAuthMethod string              `json:"primaryAuthMethod"`
	Profile           UserProfileResponse `json:"profile"`
}
