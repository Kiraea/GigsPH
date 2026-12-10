using System.Text;
using System.Text.Json.Serialization;
using Amazon;
using Amazon.S3;
using FluentValidation;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.DataProtection.KeyManagement;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Org.BouncyCastle.Tls;
using PrjA.Domain.Entities;
using PrjA.Features.Auth.CheckToken;
using PrjA.Features.Auth.Login;
using PrjA.Features.Auth.Register;
using PrjA.Features.Conversations.StartDirectConversation;
using PrjA.Features.Conversations.SendMessage;
using PrjA.Features.Conversations.GetConversationMessages;
using PrjA.Features.Conversations.GetConversations;
using PrjA.Features.Conversations.RespondToDirectRequest;
using PrjA.Features.Conversations.GroupConversation.CreateGroupConversation;
using PrjA.Features.Conversations.GroupConversation.GetGroupDetails;
using PrjA.Features.Conversations.GroupConversation.InviteGroupMember;
using PrjA.Features.Conversations.GroupConversation.GetGroupInvitations;
using PrjA.Features.Conversations.GroupConversation.RespondToGroupInvitation;
using PrjA.Features.Conversations.GroupConversation.RemoveGroupMember;
using PrjA.Features.Conversations.GroupConversation.LeaveGroup;
using PrjA.Features.Conversations.GroupConversation.UpdateGroup;
using PrjA.Features.Conversations.GroupConversation.TransferGroupOwnership;
using PrjA.Features.Bands.RespondToBandInvitation;
using PrjA.Features.Bands.CreateBand;
using PrjA.Features.Bands.GetBand;
using PrjA.Features.Bands.GetMyBandInvitations;
using PrjA.Features.Bands.GetMyBands;
using PrjA.Features.Bands.GetPublicBands;
using PrjA.Features.Bands.LeaveBand;
using PrjA.Features.Bands.SendInvitation;
using PrjA.Features.Bands.UpdateBandMemberRole;
using PrjA.Features.Conversations.Realtime;
using PrjA.Features.Genres;
using PrjA.Features.Instruments;
using PrjA.Features.Posts.CreatePost;
using PrjA.Features.Posts.DeletePost;
using PrjA.Features.Posts.UpdatePost;
using PrjA.Features.Posts.GetPublicPosts;
using PrjA.Features.Posts.GetPublisherPosts;
using PrjA.Features.Posts.SetLikeStatusPost;
using PrjA.Features.Posts.GetPost;
using PrjA.Features.Posts.RecordPostWatch;
using PrjA.Features.MusicListings.CreateMusicListing;
using PrjA.Features.MusicListings.GetMusicListings;
using PrjA.Features.MusicListings.GetMyMusicListings;
using PrjA.Features.MusicListings.GetMusicListing;
using PrjA.Features.MusicListings.ApplyToMusicListingSlot;
using PrjA.Features.MusicListings.GetMusicListingApplications;
using PrjA.Features.MusicListings.GetMyMusicListingApplications;
using PrjA.Features.MusicListings.AcceptMusicListingApplicant;
using PrjA.Features.MusicListings.CancelMusicListingApplication;
using PrjA.Features.MusicListings.CancelMusicListing;
using PrjA.Features.MusicListings.DeleteMusicListing;
using PrjA.Features.Uploads;
using PrjA.Features.User.GetPublicProfile;
using PrjA.Features.User.GetUsers;
using PrjA.Features.User.Onboarding;
using PrjA.Features.User.UpdateProfile;
using PrjA.Infrastructure;
using PrjA.Infrastructure.Email;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(
        namingPolicy:null, allowIntegerValues:false));
    // naming policy mean that it wont follow the camelcase like facebook it will still be Facebook
});
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();
builder.Services.AddSignalR();
builder.Configuration.AddJsonFile("appsettings.Custom.json", false, true);



builder.Services.Configure<SmtpOptions>(builder.Configuration.GetSection("Smtp"));

builder.Services.AddDbContext<AppDbContext>(options =>
{
    options.UseNpgsql(
        builder.Configuration.GetConnectionString("DefaultConnection"));
});


builder.Services.Configure<AWSOptions>(builder.Configuration.GetSection("AWS"));


// amazozn doesnt recommend putting the creds on the return amazonclientS3 should be in ~/.aws.credentials
builder.Services.AddSingleton<IAmazonS3>(sp =>
{

    if (string.IsNullOrEmpty(builder.Configuration["AWS:ServiceUrl"]) ||
        string.IsNullOrEmpty(builder.Configuration["AWS:Region"]))
    {
        throw new Exception("invalid AWS creds");
    }

    var s3Config = new AmazonS3Config()
    {
        ServiceURL = builder.Configuration["AWS:ServiceUrl"],
        AuthenticationRegion = builder.Configuration["AWS:Region"],
        ForcePathStyle = true,
        // force path style isbasically http://localhost:4566/(bucket)/(objectkey)
        // if not then http://(bucket).(localhost):/4566/(objectkey)
    };
    return new AmazonS3Client(s3Config);
});
builder.Services.AddSingleton<S3MediaStorage>(sp =>
{
    var s3Client = sp.GetRequiredService<IAmazonS3>();
    
    var bucketName =  builder.Configuration["S3:BucketName"];
    if (string.IsNullOrWhiteSpace(bucketName))
    {
        throw new Exception("bucket name is empty");
    }
    return new S3MediaStorage(s3Client, bucketName);
});

// This is for wrapper since we are making a Service


builder.Services.AddSingleton<IConnectionMultiplexer>(_ =>
    ConnectionMultiplexer.Connect(builder.Configuration.GetConnectionString("Redis") ??
                                  throw new Exception("No Multiplexer Found"))
);

builder.Services.AddProblemDetails(options =>
{
    options.CustomizeProblemDetails = (context) =>
    {
        context.ProblemDetails.Extensions.TryAdd("traceId", context.HttpContext.TraceIdentifier);

    };
});
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();


builder.Services.AddValidatorsFromAssembly(typeof(Program).Assembly);

builder.Services.AddAuthentication(options =>
{
    options.DefaultScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultForbidScheme = JwtBearerDefaults.AuthenticationScheme;
    
}).AddJwtBearer(options =>
{
    options.TokenValidationParameters.RequireAudience = true;
    options.TokenValidationParameters.ValidAudience = builder.Configuration["Jwt:Audience"];
    options.TokenValidationParameters.ValidIssuer = builder.Configuration["Jwt:Issuer"];
    options.TokenValidationParameters.IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:SecretKey"]!));

    options.Events = new JwtBearerEvents()
    {
        OnMessageReceived = context =>
        {
            context.Token = context.Request.Cookies["access_token"];
            return Task.CompletedTask;
        }
    };
});
builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection("Jwt"));

builder.Services.AddIdentityCore<AppUser>(options =>
    {
        options.User.RequireUniqueEmail = true;
    }).AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<AppDbContext>()
    .AddDefaultTokenProviders().AddSignInManager();

builder.Services.AddScoped<LoginHandler>();
builder.Services.AddScoped<RegisterHandler>();
builder.Services.AddScoped<CheckTokenHandler>();
builder.Services.AddScoped<UpdateProfileHandler>();
builder.Services.AddScoped<GetGenresHandler>();
builder.Services.AddScoped<GetInstrumentsHandler>();

builder.Services.AddScoped<GetPublicProfileHandler>();
builder.Services.AddScoped<GetUsersHandler>();

builder.Services.AddScoped<EmailSender>();
builder.Services.AddScoped<OnboardingHandler>();
builder.Services.AddScoped<CreateBandEndpointHandler>();
builder.Services.AddScoped<GetBandHandler>();
builder.Services.AddScoped<GetMyBandsHandler>();
builder.Services.AddScoped<GetMyBandInvitationsHandler>();
builder.Services.AddScoped<GetPublicBandsHandler>();
builder.Services.AddScoped<RespondToBandInvitationHandler>();
builder.Services.AddScoped<SendInvitationHandler>();
builder.Services.AddScoped<LeaveBandHandler>();
builder.Services.AddScoped<UpdateBandMemberRoleHandler>();
builder.Services.AddScoped<CreatePostHandler>();
builder.Services.AddScoped<DeletePostHandler>();
builder.Services.AddScoped<UpdatePostHandler>();
builder.Services.AddScoped<GetPublicPostsHandler>();
builder.Services.AddScoped<GetPublisherPostsHandler>();
builder.Services.AddScoped<SetLikeStatusPostHandler>();
builder.Services.AddScoped<GetPostHandler>();
builder.Services.AddScoped<RecordPostWatchHandler>();
builder.Services.AddScoped<UploadHandler>();
builder.Services.AddScoped<StartDirectConversationHandler>();
builder.Services.AddScoped<SendMessageHandler>();
builder.Services.AddScoped<GetConversationMessagesHandler>();
builder.Services.AddScoped<GetConversationsHandler>();
builder.Services.AddScoped<RespondToDirectRequestHandler>();
builder.Services.AddScoped<CreateGroupConversationHandler>();
builder.Services.AddScoped<GetGroupDetailsHandler>();
builder.Services.AddScoped<InviteGroupMemberHandler>();
builder.Services.AddScoped<GetGroupInvitationsHandler>();
builder.Services.AddScoped<RespondToGroupInvitationHandler>();
builder.Services.AddScoped<RemoveGroupMemberHandler>();
builder.Services.AddScoped<LeaveGroupHandler>();
builder.Services.AddScoped<UpdateGroupHandler>();
builder.Services.AddScoped<TransferGroupOwnershipHandler>();
builder.Services.AddScoped<CreateMusicListingHandler>();
builder.Services.AddScoped<GetMusicListingsHandler>();
builder.Services.AddScoped<GetMyMusicListingsHandler>();
builder.Services.AddScoped<GetMusicListingHandler>();
builder.Services.AddScoped<ApplyToMusicListingSlotHandler>();
builder.Services.AddScoped<GetMusicListingApplicationsHandler>();
builder.Services.AddScoped<GetMyMusicListingApplicationsHandler>();
builder.Services.AddScoped<AcceptMusicListingApplicantHandler>();
builder.Services.AddScoped<CancelMusicListingApplicationHandler>();
builder.Services.AddScoped<CancelMusicListingHandler>();
builder.Services.AddScoped<DeleteMusicListingHandler>();



const string FrontendCors = "Frontend";

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>();
builder.Services.AddCors(options =>
{
    options.AddPolicy(FrontendCors, policy =>
    {
        policy.WithOrigins(allowedOrigins!).AllowAnyHeader().AllowAnyMethod().AllowCredentials();
    });
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{

    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var canConnect = await db.Database.CanConnectAsync();
    Console.WriteLine(canConnect);
}



using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    await SeedDb.SeedGenresAsync(db);
    await SeedDb.SeedInstrumentsAsync(db);
    await SeedDb.SeedRolesAsync(roleManager);
}

var runSeedDummy = args.Contains("--seed-dummy", StringComparer.OrdinalIgnoreCase);
var runDeleteDummy = args.Contains("--delete-dummy", StringComparer.OrdinalIgnoreCase);

if (runSeedDummy || runDeleteDummy)
{
    if (!app.Environment.IsDevelopment())
    {
        Console.Error.WriteLine("Refusing to run dummy data commands outside the Development environment.");
        Environment.ExitCode = 1;
        return;
    }

    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<AppUser>>();

    async Task<bool> TryRunDummyCommandAsync(string fullTypeName)
    {
        var runMethod = typeof(Program).Assembly.GetType(fullTypeName)?.GetMethod("RunAsync");
        if (runMethod is null)
        {
            Console.Error.WriteLine($"'{fullTypeName}' is not available in this build.");
            Environment.ExitCode = 1;
            return false;
        }

        await (Task)runMethod.Invoke(null, [db, userManager])!;
        return true;
    }

    if (runDeleteDummy)
    {
        if (!await TryRunDummyCommandAsync("PrjA.Infrastructure.DummyData.DeleteDummyData"))
        {
            return;
        }
    }

    if (runSeedDummy)
    {
        await TryRunDummyCommandAsync("PrjA.Infrastructure.DummyData.SeedDummyData");
    }

    return;
}

app.UseExceptionHandler();
app.UseStatusCodePages();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseCors(FrontendCors); // below auth and autho
app.UseAuthentication();
app.UseAuthorization();

app.MapHub<Chathub>("/hubs/chat");
app.MapControllers();

app.Run();
