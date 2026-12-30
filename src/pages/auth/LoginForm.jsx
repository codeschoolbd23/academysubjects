import UserLogin from "./UserLogin";
import AccountRegistrationForm from "./AccountRegistrationForm";
export default function LoginForm(props) {
  const {
    activeTab,
    setActiveTab,
    setPendingGoogleUser,
    clearMessages,
    error,
    infoMsg,
  } = props;
  const isReg = activeTab === "register";
  return (
    <div className="space-y-4 p-5 sm:p-6">
      {error && (
        <div className="alert alert-error rounded-2xl py-2.5 text-xs font-semibold">
          {error}
        </div>
      )}
      {infoMsg && (
        <div className="alert alert-success rounded-2xl py-2.5 text-xs font-semibold">
          {infoMsg}
        </div>
      )}
      {!isReg ? (
        <UserLogin
          {...props}
          onSwitchToRegister={() => {
            setActiveTab("register");
            clearMessages();
          }}
        />
      ) : (
        <AccountRegistrationForm
          {...props}
          onSwitchToLogin={() => {
            setActiveTab("user");
            setPendingGoogleUser(null);
            clearMessages();
          }}
        />
      )}
    </div>
  );
}
